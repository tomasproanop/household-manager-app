import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Link } from 'react-router-dom';
import regression from 'regression';

ChartJS.register(ArcElement, Tooltip, Legend);

function Dashboard({ user }) {
  const [pendingTasks, setPendingTasks] = useState([]);
  const [overdueTasks, setOverdueTasks] = useState([]);
  const [taskDistribution, setTaskDistribution] = useState({});
  const [latestShoppingList, setLatestShoppingList] = useState(null);
  const [shoppingHistory, setShoppingHistory] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shoppingLoading, setShoppingLoading] = useState(true);
  const [budgetData, setBudgetData] = useState(null);
  const [budgetLoading, setBudgetLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch all pending tasks for current user
        const allTasksRes = await axios.get(`/api/tasks?assignee=${user._id}&status_ne=done`);
        const allTasks = allTasksRes.data;
        
        // Get today's date in YYYY-MM-DD format
        const today = new Date().toISOString().split('T')[0];
        
        // Filter pending tasks (not done, not overdue)
        const pending = allTasks.filter(task => 
          task.status !== 'done' && 
          (!task.due_date || task.due_date >= today)
        );
        
        // Filter overdue tasks (not done, due date in past)
        const overdue = allTasks.filter(task => 
          task.status !== 'done' && 
          task.due_date && 
          task.due_date < today
        );
        
        setPendingTasks(pending);
        setOverdueTasks(overdue);
        
        // Fetch task distribution
        const distributionRes = await axios.get('/api/tasks/distribution');
        setTaskDistribution(distributionRes.data);
        
        setLoading(false);
      } catch (err) {
        setError('Fehler beim Laden der Dashboard-Daten');
        console.error('Fehler:', err);
        setLoading(false);
      }
    };
    
    const fetchShoppingData = async () => {
      try {
        setShoppingLoading(true);
        
        // Fetch latest shopping list
        const latestRes = await axios.get('/api/shoppingList/latest');
        setLatestShoppingList(latestRes.data);
        
        // Fetch shopping history for prediction
        const historyRes = await axios.get('/api/shoppingList');
        setShoppingHistory(historyRes.data);
        
        // Calculate prediction if we have enough data
        if (historyRes.data.length >= 2) {
          const sortedHistory = [...historyRes.data].sort((a, b) => 
            new Date(a.date) - new Date(b.date)
          );
          
          const data = sortedHistory.map((entry, index) => [
            index, 
            entry.total
          ]);
          
          const result = regression.linear(data);
          const nextIndex = data.length;
          const pred = result.predict(nextIndex)[1];
          setPrediction(Math.max(0, pred));
        }
        
        setShoppingLoading(false);
      } catch (err) {
        console.error('Fehler beim Laden der Einkaufsdaten', err);
        setShoppingLoading(false);
      }
    };
    
    const fetchBudgetData = async () => {
      try {
        setBudgetLoading(true);
        const res = await axios.get('/api/budget');
        setBudgetData(res.data);
        setBudgetLoading(false);
      } catch (err) {
        console.error('Fehler beim Laden der Budget-Daten', err);
        setBudgetLoading(false);
      }
    };
    
    if (user) {
      fetchDashboardData();
      fetchShoppingData();
      fetchBudgetData();
    }
  }, [user]);

  // Budget helper function
  const getBudgetStatus = (budget) => {
    if (!budget || !budget.categories) return { total: 0, spent: 0, remaining: 0 };
    
    const spent = budget.categories.reduce(
      (sum, cat) => sum + (cat.expenses || []).reduce(
        (catSum, exp) => catSum + exp.amount, 0), 0
    );
    
    return {
      total: budget.totalBudget || 0,
      spent,
      remaining: (budget.totalBudget || 0) - spent
    };
  };

  // Chart data
  const chartData = {
    labels: Object.keys(taskDistribution),
    datasets: [
      {
        data: Object.values(taskDistribution),
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40'
        ],
        hoverBackgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40'
        ]
      }
    ]
  };

  const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  if (loading) return <p>Lade Dashboard...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  
  return (
    <div style={{ width: '90%', maxWidth: '1000px', margin: '20px auto' }}>
      <h2>Dashboard für {capitalize(user.name)}</h2>
      
      <div style={{ 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: '20px', 
        marginBottom: '30px'
      }}>
        {/* Pending tasks */}
        <div style={{ 
          flex: 1, 
          minWidth: '300px', 
          border: '1px solid #ccc', 
          padding: '15px', 
          borderRadius: '8px',
          background: '#fff'
        }}>
          <h3>Ausstehende Aufgaben ({pendingTasks.length})</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {pendingTasks.map(task => (
              <li key={task._id} style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                <strong>{task.name}</strong><br />
                Fällig am: {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'Kein Datum'}
                <br />
                Status: {task.status === 'in_progress' ? 'In Bearbeitung' : 'Offen'}
              </li>
            ))}
            {pendingTasks.length === 0 && <li>Keine ausstehenden Aufgaben</li>}
          </ul>
        </div>
        
        {/* Overdue tasks */}
        <div style={{ 
          flex: 1, 
          minWidth: '300px', 
          border: '1px solid #ccc', 
          padding: '15px', 
          borderRadius: '8px',
          background: '#fff'
        }}>
          <h3 style={{ color: '#d32f2f' }}>Überfällige Aufgaben ({overdueTasks.length})</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {overdueTasks.map(task => (
              <li key={task._id} style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                <strong>{task.name}</strong><br />
                Fällig am: {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'Kein Datum'}
                <span style={{ color: 'red', marginLeft: '10px' }}>(Überfällig)</span>
                <br />
                Status: {task.status === 'in_progress' ? 'In Bearbeitung' : 'Offen'}
              </li>
            ))}
            {overdueTasks.length === 0 && <li>Keine überfälligen Aufgaben</li>}
          </ul>
        </div>
        
        {/* Shopping card */}
        <div style={{ 
          flex: 1, 
          minWidth: '300px', 
          border: '1px solid #ccc', 
          padding: '15px', 
          borderRadius: '8px',
          background: '#fff'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Einkaufsliste</h3>
            <Link to="/shopping-list" style={{ fontSize: '0.9rem', color: '#2196F3' }}>
              Zur Einkaufsliste
            </Link>
          </div>
          
          {shoppingLoading ? (
            <p>Lade Einkaufsdaten...</p>
          ) : (
            <>
              {/* Latest shopping list */}
              <div style={{ marginBottom: '15px' }}>
                <h4 style={{ marginBottom: '8px' }}>Letzter Einkauf</h4>
                {latestShoppingList ? (
                  <div>
                    <div style={{ fontSize: '0.9rem' }}>
                      {new Date(latestShoppingList.date).toLocaleDateString('de-DE', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                      {latestShoppingList.total.toFixed(2)} €
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '5px' }}>
                      {latestShoppingList.items.length} Artikel
                    </div>
                  </div>
                ) : (
                  <p>Keine Einkaufsdaten vorhanden</p>
                )}
              </div>
              
              {/* Prediction */}
              <div>
                <h4 style={{ marginBottom: '8px' }}>Ausgabenprognose</h4>
                {prediction !== null ? (
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#2E7D32' }}>
                      {prediction.toFixed(2)} €
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '5px' }}>
                      Basierend auf {shoppingHistory.length} Einkäufen
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#666' }}>
                      N/A
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '5px' }}>
                      {shoppingHistory.length === 1 
                        ? '1 Einkauf - Speichere einen weiteren für Prognose' 
                        : 'Zu wenig Daten für Prognose'}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        
        {/* Budget card */}
        <div style={{ 
          flex: 1, 
          minWidth: '300px', 
          border: '1px solid #ccc', 
          padding: '15px', 
          borderRadius: '8px',
          background: '#fff'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Haushaltsbudget</h3>
            <Link to="/budget" style={{ fontSize: '0.9rem', color: '#2196F3' }}>
              Zum Budget
            </Link>
          </div>
          
          {budgetLoading ? (
            <p>Lade Budgetdaten...</p>
          ) : (
            <>
              <div style={{ marginBottom: '15px' }}>
                <h4 style={{ marginBottom: '8px' }}>Budget Status</h4>
                {budgetData ? (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Gesamt:</span>
                      <span style={{ fontWeight: 'bold' }}>{budgetData.totalBudget.toFixed(2)} €</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Ausgegeben:</span>
                      <span style={{ color: '#d32f2f' }}>
                        {getBudgetStatus(budgetData).spent.toFixed(2)} €
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Verbleibend:</span>
                      <span style={{ color: '#2E7D32', fontWeight: 'bold' }}>
                        {getBudgetStatus(budgetData).remaining.toFixed(2)} €
                      </span>
                    </div>
                  </div>
                ) : (
                  <p>Keine Budgetdaten vorhanden</p>
                )}
              </div>
              
              <div>
                <h4 style={{ marginBottom: '8px' }}>Kategorie Limits</h4>
                {budgetData && budgetData.categories && budgetData.categories.length > 0 ? (
                  <div>
                    {budgetData.categories.slice(0, 3).map((cat) => {
                      const total = (cat.expenses || []).reduce((sum, exp) => sum + exp.amount, 0);
                      const exceeded = cat.limit > 0 && total > cat.limit;
                      
                      return (
                        <div key={cat.name} style={{ marginBottom: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{cat.name}:</span>
                            <span style={exceeded ? { color: '#f44336', fontWeight: 'bold' } : {}}>
                              {total.toFixed(2)}€ / {cat.limit.toFixed(2)}€
                            </span>
                          </div>
                          <div style={{ 
                            height: '6px', 
                            background: '#e0e0e0', 
                            borderRadius: '3px',
                            marginTop: '5px'
                          }}>
                            <div 
                              style={{ 
                                height: '100%', 
                                width: `${Math.min(100, (total / cat.limit) * 100)}%`, 
                                background: exceeded ? '#f44336' : '#4CAF50',
                                borderRadius: '3px'
                              }} 
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p>Keine Kategorien definiert</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Task donut chart */}
      <div style={{ 
        border: '1px solid #ccc', 
        padding: '20px', 
        borderRadius: '8px',
        background: '#fff'
      }}>
        <h3>Aufgabenverteilung im Haushalt</h3>
        <div style={{ maxWidth: '400px', margin: '0 auto' }}>
          <Doughnut data={chartData} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;