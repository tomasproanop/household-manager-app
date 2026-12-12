const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, default: 1 },
  price: { type: Number, default: 0 }
});

const shoppingListSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  total: { type: Number, required: true },
  items: [itemSchema]
});

module.exports = mongoose.model('ShoppingList', shoppingListSchema);