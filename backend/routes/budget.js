const express = require('express');
const router = express.Router();
const Budget = require('../models/budget');

// Get current budget
router.get('/', async (req, res) => {
  try {
    const budget = await Budget.findOne().sort({ createdAt: -1 });
    res.json(budget || { totalBudget: 0, categories: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Set total budget
router.post('/total', async (req, res) => {
  const { totalBudget } = req.body;
  try {
    let budget = await Budget.findOne().sort({ createdAt: -1 });
    
    if (!budget) {
      budget = new Budget({ totalBudget });
    } else {
      budget.totalBudget = Number(totalBudget) || 0;
    }
    
    const savedBudget = await budget.save();
    res.status(201).json(savedBudget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Add expense
router.post('/expense', async (req, res) => {
  const { category, amount, description, addedBy } = req.body;
  
  try {
    let budget = await Budget.findOne().sort({ createdAt: -1 });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found. Set total budget first.' });
    }
    
    let categoryObj = budget.categories.find(c => c.name === category);
    
    if (!categoryObj) {
      categoryObj = { name: category, limit: 0, expenses: [] };
      budget.categories.push(categoryObj);
    }
    
    categoryObj.expenses.push({ 
      amount: Number(amount) || 0, 
      description: description || 0,
      addedBy 
    });
    
    const updatedBudget = await budget.save();
    res.status(201).json(updatedBudget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Set category limit
router.put('/limit', async (req, res) => {
  const { category, limit } = req.body;
  
  try {
    let budget = await Budget.findOne().sort({ createdAt: -1 });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found. Set total budget first.' });
    }
    
    let categoryObj = budget.categories.find(c => c.name === category);
    
    if (!categoryObj) {
      categoryObj = { name: category, limit: Number(limit) || 0, expenses: [] };
      budget.categories.push(categoryObj);
    } else {
      categoryObj.limit = limit;
    }
    
    const updatedBudget = await budget.save();
    res.json(updatedBudget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// delete expense
router.delete('/expense/:expenseId', async (req, res) => {
  const { expenseId } = req.params;
  const { category } = req.body; // Get category from request body
  
  try {
    const budget = await Budget.findOne();
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }
    
    // Find the category
    const categoryIndex = budget.categories.findIndex(c => c.name === category);
    if (categoryIndex === -1) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Find and remove the expense
    const expenseIndex = budget.categories[categoryIndex].expenses.findIndex(
      e => e._id.toString() === expenseId
    );
    
    if (expenseIndex === -1) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    
    budget.categories[categoryIndex].expenses.splice(expenseIndex, 1);
    
    const updatedBudget = await budget.save();
    res.json(updatedBudget);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// update a category
router.put('/category', async (req, res) => {
  const { oldName, newName, limit } = req.body;
  
  try {
    const budget = await Budget.findOne();
    if (!budget) {
      return res.status(404).json({ message: 'Budget nicht gefunden' });
    }
    
    const categoryIndex = budget.categories.findIndex(c => c.name === oldName);
    if (categoryIndex === -1) {
      return res.status(404).json({ message: 'Kategorie nicht gefunden' });
    }
    
    // check if new name is taken
    if (newName && newName !== oldName) {
      const nameExists = budget.categories.some(c => c.name === newName);
      if (nameExists) {
        return res.status(400).json({ message: 'Kategoriename existiert bereits' });
      }
    }
    
    // update the category
    if (newName) budget.categories[categoryIndex].name = newName;
    if (limit !== undefined) budget.categories[categoryIndex].limit = Number(limit) || 0;
    
    const updatedBudget = await budget.save();
    res.json(updatedBudget);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// delete a category
router.delete('/category', async (req, res) => {
  const { category } = req.body;
  
  try {
    const budget = await Budget.findOne();
    if (!budget) {
      return res.status(404).json({ message: 'Budget nicht gefunden' });
    }
    
    const categoryIndex = budget.categories.findIndex(c => c.name === category);
    if (categoryIndex === -1) {
      return res.status(404).json({ message: 'Kategorie nicht gefunden' });
    }
    
    // remove the category
    budget.categories.splice(categoryIndex, 1);
    
    const updatedBudget = await budget.save();
    res.json(updatedBudget);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;