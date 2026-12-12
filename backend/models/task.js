const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Aufgabenname ist erforderlich'] 
  },
  category: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Category', 
    required: [true, 'Kategorie ist erforderlich'] 
  },
  description: { 
    type: String, 
    default: '' 
  },
  due_date: { 
    type: Date, 
    required: [true, 'Fälligkeitsdatum ist erforderlich'] 
  },
  repeat_mode: { 
    type: String, 
    enum: ['once', 'daily', 'weekly'], 
    default: 'once' 
  }, 
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high'], 
    default: 'medium' 
  },
  status: { 
    type: String, 
    enum: ['open', 'in_progress', 'done'], 
    default: 'open' 
  },
  assignee: { 
  type: mongoose.Schema.Types.ObjectId, 
  ref: 'User', 
  default: null,
  validate: {
    validator: function(v) {
      if (v === null || v === undefined || v === '') return true;
      
      if (typeof v === 'string') {
        return mongoose.Types.ObjectId.isValid(v);
      }

      return v instanceof mongoose.Types.ObjectId;
    },
    message: props => `${props.value} ist keine gültige Benutzer-ID!`
  }
},
  points: { 
    type: Number, 
    default: 0,
    min: [0, 'Punkte dürfen nicht negativ sein']
  }
});

module.exports = mongoose.model('Task', taskSchema);