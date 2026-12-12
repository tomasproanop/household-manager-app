const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import routes
const tasksRouter = require('./routes/tasks');
const categoriesRouter = require('./routes/categories');
const usersRouter = require('./routes/users');
const shoppingListRouter = require('./routes/shoppingList');
const budgetRoutes = require('./routes/budget');


// Express app setup
const app = express();
const PORT = process.env.PORT || 5000;

// app.use(cors());
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());

// MongoDB-Verbindung
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB verbunden'))
    .catch(err => console.error('MongoDB Fehler:', err));

// Beispielroute
app.get('/', (req, res) => {
    res.send('Backend läuft!');
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// mounting API routes
console.log('Mounting routes...');

app.use('/api/tasks', tasksRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/users', usersRouter);
app.use('/api/shoppingList', shoppingListRouter);
app.use('/api/budget', budgetRoutes);

app.listen(PORT, () => {
    console.log(`Server läuft auf Port ${PORT}`);
});
