import React, { useState } from 'react';
import { useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import Footer from './components/Footer';
import RegisterPage from './components/RegisterPage';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard'; 
import ShoppingList from './components/ShoppingList'; 
import BudgetTracker from './components/BudgetTracker';
import axios from 'axios';

function App() {
  const [refresh, setRefresh] = useState(false);
  const [user, setUser] = useState(null);
  const [pointsSummary, setPointsSummary] = useState([]);

  // check if user is logged in on initial load
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      fetchPointsSummary(); // for fairness system
    }
  }, []);

    // for fairness system
  const fetchPointsSummary = async () => {
    try {
      const res = await axios.get('/api/users/points/summary');
      setPointsSummary(res.data);
    } catch (err) {
      console.error('Error fetching points summary:', err);
    }
  };

  const isAssigneeBlocked = (userId) => {
    if (!pointsSummary.length) return false;

    const minPoints = Math.min(...pointsSummary.map(u => u.points || 0));
    const userPoints = pointsSummary.find(u => u._id === userId)?.points || 0;
    
    return userPoints >= minPoints + 20;
  };

  // add logout function
  const logout = () => {
    localStorage.removeItem('user');
    setUser(null); // clear user state
    setPointsSummary([]); // clear points summary
  };

  // check if user can take tasks
  const canTakeTasks = () => {
    if (!user || !pointsSummary.length) return true;
    
    const currentUserPoints = user.points || 0;
    const minPoints = Math.min(...pointsSummary.map(u => u.points || 0));
    
    return currentUserPoints < minPoints + 20;
  };

  
  return (
    <Router>
      <div>
        <h1>Haushaltmanager</h1>
        {user && (
          <>
            <h2>Hey {user.name.charAt(0).toUpperCase() + user.name.slice(1)}! Du hast {user.points} Punkte.</h2>
          </>
        )}
        <Routes>
          <Route path="/" element={<Navigate to={user ? "/dashboard" : "/register"} />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage setUser={setUser} fetchPointsSummary={fetchPointsSummary} />} />
          
          {/* Protected routes */}
          {user ? (
            <>
              <Route path="/dashboard" element={<Dashboard user={user} />} />
              <Route path="/form" element={
                <TaskForm 
                  onTaskCreated={() => setRefresh(prev => !prev)}
                  canTakeTasks={canTakeTasks()}
                  user={user}  
                  isAssigneeBlocked={isAssigneeBlocked}
                />
              } />
              <Route
                path="/tasks"
                element={
                  <TaskList
                    key={refresh}
                    user={user}
                    setUser={setUser}
                    pointsSummary={pointsSummary}
                    fetchPointsSummary={fetchPointsSummary}
                    canTakeTasks={canTakeTasks()}
                    isAssigneeBlocked={isAssigneeBlocked}
                  />
                }
              />
              <Route path="/shopping-list" element={<ShoppingList />} />
              <Route path="/budget" element={<BudgetTracker user={user} />} />
            </>
          ) : (
            <Route path="*" element={<Navigate to="/login" />} />
          )}
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
        <Footer logout={logout} />
      </div>
    </Router>
  );
}

export default App;