const express = require('express');
const router = express.Router();
const ShoppingList = require('../models/shoppingList');

// Neue Einkaufsliste erstellen
router.post('/', async (req, res) => {
  const { items } = req.body;
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shoppingList = new ShoppingList({ items, total });
  try {
    const newList = await shoppingList.save();
    res.status(201).json(newList);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Alle Listen (nur Datum und Gesamtsumme)
router.get('/', async (req, res) => {
  try {
    const lists = await ShoppingList.find({}, { date: 1, total: 1 }).sort({ date: -1 });
    res.json(lists);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Die letzte Liste mit Items
router.get('/latest', async (req, res) => {
  try {
    const latest = await ShoppingList.findOne().sort({ date: -1 });
    res.json(latest);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;