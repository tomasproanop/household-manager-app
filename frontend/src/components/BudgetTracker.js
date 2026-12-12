import React, { useState, useEffect } from "react";
import axios from "axios";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import "./BudgetTracker.css";

ChartJS.register(ArcElement, Tooltip, Legend);

function BudgetTracker({ user }) {
  const [budget, setBudget] = useState({ totalBudget: 0, categories: [] });
  const [newCategory, setNewCategory] = useState("");
  const [newExpense, setNewExpense] = useState({
    category: "",
    amount: "",
    description: "",
  });
  const [newLimit, setNewLimit] = useState({ category: "", limit: "" });
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchBudget();
  }, []);

  const fetchBudget = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/budget");
      setBudget(res.data);
      setLoading(false);
    } catch {
      setError("Fehler beim Laden des Budgets");
      setLoading(false);
    }
  };

  const handleSetTotalBudget = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/budget/total", {
        totalBudget: Number(budget.totalBudget),
      });
      fetchBudget();
    } catch {
      setError("Fehler beim Speichern des Gesamtbudgets");
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/budget/expense", {
        category: newExpense.category,
        amount: Number(newExpense.amount), 
        description: newExpense.description,
        addedBy: user._id,
      });
      setNewExpense({ category: "", amount: "", description: "" });
      fetchBudget();
    } catch (err) {
      setError("Fehler beim Hinzufügen der Ausgabe");
    }
  };

  const handleSetLimit = async (e) => {
    e.preventDefault();
    try {
      await axios.put("/api/budget/limit", {
        category: newLimit.category,
        limit: Number(newLimit.limit),
      });
      setNewLimit({ category: "", limit: "" });
      fetchBudget();
    } catch {
      setError("Fehler beim Setzen des Limits");
    }
  };

  const handleDeleteExpense = async (categoryName, expenseId) => {
    if (!window.confirm("Möchten Sie diese Ausgabe wirklich löschen?")) return;
    try {
      setIsDeleting(true);
      await axios.delete(`/api/budget/expense/${expenseId}`, {
        data: { category: categoryName },
      });
      fetchBudget();
    } catch (err) {
      setError("Fehler beim Löschen der Ausgabe");
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const startEditCategory = (category) => {
    setEditingCategory({
      oldName: category.name,
      name: category.name,
      limit: Number(category.limit),
    });
    setIsEditing(true);
  };

  const saveEditCategory = async () => {
    if (!editingCategory || !editingCategory.name.trim()) return;
    try {
      await axios.put("/api/budget/category", {
        oldName: editingCategory.oldName,
        newName: editingCategory.name,
        limit: Number(editingCategory.limit),
      });
      setEditingCategory(null);
      setIsEditing(false);
      fetchBudget();
    } catch (err) {
      setError("Fehler beim Aktualisieren der Kategorie");
      console.error(err);
    }
  };

  const handleDeleteCategory = async (categoryName) => {
    if (
      !window.confirm(
        `Möchten Sie die Kategorie "${categoryName}" und alle zugehörigen Ausgaben wirklich löschen?`
      )
    )
      return;
    try {
      await axios.delete("/api/budget/category", {
        data: { category: categoryName },
      });
      fetchBudget();
    } catch (err) {
      setError("Fehler beim Löschen der Kategorie");
      console.error(err);
    }
  };

  const handleAddCategory = () => {
    if (newCategory && !budget.categories.some((c) => c.name === newCategory)) {
      setBudget({
        ...budget,
        categories: [
          ...budget.categories,
          { name: newCategory, limit: 0, expenses: [] },
        ],
      });
      setNewCategory("");
    }
  };

  const getCategoryTotal = (category) =>
    category.expenses.reduce((sum, expense) => sum + expense.amount, 0);

  const getRemainingBudget = () => {
    const totalSpent = budget.categories.reduce(
      (sum, category) => sum + getCategoryTotal(category),
      0
    );
    return budget.totalBudget - totalSpent;
  };

  const getChartData = () => ({
    labels: budget.categories.map((c) => c.name),
    datasets: [
      {
        data: budget.categories.map((c) => getCategoryTotal(c)),
        backgroundColor: [
          "#6366F1",
          "#22C55E",
          "#F59E0B",
          "#EF4444",
          "#A855F7",
          "#14B8A6",
          "#3B82F6",
          "#84CC16",
        ],
      },
    ],
  });

  if (loading) {
    return (
      <div className="bt-loading">
        <p>Lade Budgetdaten...</p>
      </div>
    );
  }

  return (
    <div className="bt-page">
      <div className="bt-header">
        <h2 className="bt-title">Haushaltsbudget</h2>
        <div className="bt-remaining">
          Verbleibend:{" "}
          <span className="bt-remaining__value">
            {getRemainingBudget().toFixed(2)} €
          </span>
        </div>
      </div>

      {error && <div className="bt-alert bt-alert--error">{error}</div>}

      {/* Summary */}
      <div className="bt-summary">
        <div className="bt-card">
          <h3 className="bt-card__title">Gesamtbudget</h3>
          <form onSubmit={handleSetTotalBudget} className="bt-inline-form">
            <input
              className="bt-input"
              type="number"
              min="0"
              step="0.01"
              value={budget.totalBudget}
              onChange={(e) =>
                setBudget({ ...budget, totalBudget: Number(e.target.value) })
              }
              placeholder="Gesamtbudget"
            />
            <button type="submit" className="bt-btn bt-btn--primary">
              Setzen
            </button>
          </form>
        </div>

        <div className="bt-card">
          <h3 className="bt-card__title">Verteilung</h3>
          <div className="bt-chart">
            <Doughnut data={getChartData()} />
          </div>
        </div>
      </div>

      {/* Category management */}
      <div className="bt-card">
        <h3 className="bt-card__title">Kategorien verwalten</h3>

        <div className="bt-row">
          <div className="bt-field">
            <label className="bt-label">Neue Kategorie</label>
            <div className="bt-inline">
              <input
                className="bt-input"
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="z. B. Lebensmittel"
              />
              <button
                onClick={handleAddCategory}
                className="bt-btn bt-btn--primary"
              >
                Hinzufügen
              </button>
            </div>
          </div>

          <div className="bt-field">
            <label className="bt-label">Limit setzen</label>
            <form onSubmit={handleSetLimit} className="bt-inline">
              <select
                className="bt-input"
                value={newLimit.category}
                onChange={(e) =>
                  setNewLimit({ ...newLimit, category: e.target.value })
                }
                required
              >
                <option value="">Kategorie wählen</option>
                {budget.categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                className="bt-input"
                type="number"
                min="0"
                step="0.01"
                value={newLimit.limit}
                onChange={(e) =>
                  setNewLimit({ ...newLimit, limit: e.target.value })
                }
                placeholder="Limit in €"
                required
              />
              <button type="submit" className="bt-btn bt-btn--setzen">
                Limit setzen
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Expenses */}
      <div className="bt-card">
        <h3 className="bt-card__title">Ausgaben hinzufügen</h3>
        <form onSubmit={handleAddExpense} className="bt-grid3">
          <select
            className="bt-input"
            value={newExpense.category}
            onChange={(e) =>
              setNewExpense({ ...newExpense, category: e.target.value})
            }
            required
          >
            <option value="">Kategorie wählen</option>
            {budget.categories.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>

          <input
            className="bt-input"
            type="number"
            min="0.01"
            step="0.01"
            value={newExpense.amount}
            onChange={(e) =>
              setNewExpense({ ...newExpense, amount: e.target.value })
            }
            placeholder="Betrag in €"
            required
          />

          <input
            className="bt-input"
            type="text"
            value={newExpense.description}
            onChange={(e) =>
              setNewExpense({
                ...newExpense,
                description: e.target.value
              })
            }
            placeholder="Beschreibung (optional)"
          />

          <div className="bt-grid3__actions">
            <button type="submit" className="bt-btn bt-btn--hinzufügen">
              Ausgabe hinzufügen
            </button>
          </div>
        </form>
      </div>

      {/* Categories list */}
      <div className="bt-cards-grid">
        {budget.categories.map((category) => {
          const total = getCategoryTotal(category);
          const exceeded = category.limit > 0 && total > category.limit;
          const isEditingThis = editingCategory?.oldName === category.name;

          return (
            <div
              key={category.name}
              className={`bt-card bt-category ${
                exceeded ? "bt-category--exceeded" : ""
              }`}
            >
              {isEditingThis ? (
                <div className="bt-edit">
                  <div className="bt-grid2">
                    <input
                      className="bt-input-change"
                      type="text"
                      value={editingCategory.name}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          name: e.target.value,
                        })
                      }
                      placeholder="Kategoriename"
                    />
                    <input
                      className="bt-input-change"
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingCategory.limit}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          limit: e.target.value,
                        })
                      }
                      placeholder="Limit in €"
                    />
                  </div>

                  <div className="bt-actions">
                    <button
                      onClick={saveEditCategory}
                      className="bt-btn bt-btn--success"
                    >
                      Speichern
                    </button>
                    <button
                      onClick={() => {
                        setEditingCategory(null);
                        setIsEditing(false);
                      }}
                      className="bt-btn bt-btn--ghost"
                    >
                      Abbrechen
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="bt-category__head">
                    <div>
                      <h4 className="bt-category__title">{category.name}</h4>
                      <div
                        className={`bt-category__meta ${
                          exceeded ? "bt-text--danger" : ""
                        }`}
                      >
                        Ausgegeben: {total.toFixed(2)} €
                        {category.limit > 0 &&
                          ` / Limit: ${category.limit.toFixed(2)} €`}
                        {exceeded && " • Limit überschritten!"}
                      </div>
                    </div>

                    <div className="bt-icon-actions">
                      <button
                        onClick={() => startEditCategory(category)}
                        className="bt-icon-btn"
                        title="Kategorie bearbeiten"
                        aria-label="Kategorie bearbeiten"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.name)}
                        className="bt-icon-btn bt-icon-btn--danger"
                        title="Kategorie löschen"
                        aria-label="Kategorie löschen"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {category.expenses.length > 0 && (
                    <ul className="bt-expenses">
                      {category.expenses.map((expense) => (
                        <li key={expense._id} className="bt-expense">
                          <div className="bt-expense__left">
                            <div className="bt-expense__desc">
                              {expense.description || "Keine Beschreibung"}
                            </div>
                            <div className="bt-expense__date">
                              {new Date(expense.date).toLocaleDateString(
                                "de-DE"
                              )}
                            </div>
                          </div>

                          <div className="bt-expense__right">
                            <span className="bt-expense__amount">
                              {expense.amount.toFixed(2)} €
                            </span>
                            <button
                              onClick={() =>
                                handleDeleteExpense(category.name, expense._id)
                              }
                              disabled={isDeleting}
                              className="bt-icon-btn bt-icon-btn--danger"
                              title="Ausgabe löschen"
                              aria-label="Ausgabe löschen"
                            >
                              ×
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BudgetTracker;
