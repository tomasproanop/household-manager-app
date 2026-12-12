import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

// Task-related API calls
export const getTasks = () => API.get('/tasks');
export const createTask = (task) => API.post('/tasks', { 
  ...task,
  points: parseInt(task.points) || 0 
});
export const updateTask = (id, task) => API.put(`/tasks/${id}`, {
  ...task,
  points: parseInt(task.points) || 0 
});
export const deleteTask = (id) => API.delete(`/tasks/${id}`);
export const getCategories = () => API.get('/categories');
export const getUsers = () => API.get('/users');

// Login and registration
export const registerUser = (userData) => API.post('/users', userData);
export const loginUser = (credentials) => API.post('/users/login', credentials);

// Shopping List API calls - NEW
export const getLatestShoppingList = () => API.get('/shoppingList/latest');
export const getShoppingLists = () => API.get('/shoppingList');
export const createShoppingList = (items) => API.post('/shoppingList', { items });

// Budget API calls
export const getBudget = () => API.get('/budget');
export const setTotalBudget = (totalBudget) => API.post('/budget/total', { totalBudget });
export const addExpense = (expense) => API.post('/budget/expense', expense);
export const setCategoryLimit = (category, limit) => API.put('/budget/limit', { category, limit });