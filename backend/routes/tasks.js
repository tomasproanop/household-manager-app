const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/task');
const router = express.Router();
const User = require('../models/user');

router.get('/', async (req, res) => {
  try {
    // build query based on parameters
    const query = {};
    
    // assignee filter
    if (req.query.assignee) {
      if (req.query.assignee === 'null') {
        query.assignee = null;
      } else {
        query.assignee = req.query.assignee;
      }
    }
    
    // status filter
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    // status not equal filter
    if (req.query.status_ne) {
      query.status = { $ne: req.query.status_ne };
    }
    
    // due date filter
    if (req.query.due_date_lt) {
      query.due_date = { $lt: req.query.due_date_lt };
    }
    
    const tasks = await Task.find(query)
      .populate('category')
      .populate({
        path: 'assignee',
        select: 'name username'    
      });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

router.post('/', async (req, res) => {
  try {

    if (req.body.assignee && !mongoose.Types.ObjectId.isValid(req.body.assignee)) {
      return res.status(400).json({ message: 'Invalid assignee ID' });
    }

    const task = new Task(req.body);
    await task.save();
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: 'Bad request', error });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const previousStatus = task.status;
    
    // update all fields
    const updateFields = [
      'name', 'description', 'due_date', 'category',
      'priority', 'status', 'repeat_mode', 'assignee', 'points'
    ];
    
    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });
    
    await task.save();

    // recurring task creation
    if (previousStatus !== 'done' && task.status === 'done' && task.repeat_mode !== 'once') {
      let nextDate = new Date(task.due_date);
      
      switch (task.repeat_mode) {
        case 'daily':
          nextDate.setDate(nextDate.getDate() + 1);
          break;
        case 'weekly':
          nextDate.setDate(nextDate.getDate() + 7);
          break;
        case 'monthly':
          nextDate.setMonth(nextDate.getMonth() + 1);
          break;
      }
      
      // create new recurring task
      const newTask = new Task({
        ...task.toObject(),
        _id: undefined,
        status: 'open',
        due_date: nextDate,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await newTask.save();
    }

    await task.populate('assignee category');
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Ungültige Aufgaben-ID' });
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({ message: 'Aufgabe nicht gefunden' });
    }

    res.json({ message: 'Aufgabe erfolgreich gelöscht' });
  } catch (error) {
    console.error('Fehler beim Löschen der Aufgabe:', error);
    res.status(500).json({ message: 'Interner Serverfehler' });
  }
});

// Add this to your tasks router
router.get('/distribution', async (req, res) => {
  try {
    const tasks = await Task.find().populate({
      path: 'assignee',
      select: 'name'
    });
    
    const distribution = {};
    
    tasks.forEach(task => {
      let assigneeName = 'Nicht zugewiesen';
      
      if (task.assignee) {
        assigneeName = task.assignee.name || 'Unbekannt';
        // Capitalize first letter
        assigneeName = assigneeName.charAt(0).toUpperCase() + assigneeName.slice(1).toLowerCase();
      }
      
      if (!distribution[assigneeName]) {
        distribution[assigneeName] = 0;
      }
      
      distribution[assigneeName] += 1;
    });
    
    res.json(distribution);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router;