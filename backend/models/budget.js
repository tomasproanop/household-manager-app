const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  description: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  limit: { type: Number, default: 0 },
  expenses: [expenseSchema]
});

const budgetSchema = new mongoose.Schema({
  totalBudget: { type: Number, required: true, default: 0 },
  categories: [categorySchema]
}, { timestamps: true });

module.exports = mongoose.model('Budget', budgetSchema);