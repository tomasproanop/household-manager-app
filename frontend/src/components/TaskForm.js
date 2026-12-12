import React, { useState, useEffect } from "react";
import { createTask, getCategories, getUsers } from "../api";
import { toast } from "react-toastify";

export default function TaskForm({ onTaskCreated, canTakeTasks, user, isAssigneeBlocked }) {
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);

  const [task, setTask] = useState({
    name: "",
    category: "",
    description: "",
    due_date: new Date().toISOString().split("T")[0],
    repeat_mode: "once",
    priority: "medium",
    status: "open",
    assignee: "",
    points: 0,
  });

  const categoryMap = {
    kueche: "Küche",
    bad: "Bad",
    wohnzimmer: "Wohnzimmer",
    schlafzimmer: "Schlafzimmer",
    verwaltung: "Verwaltung",
    einkaufen: "Einkaufen",
  };

  const capitalize = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTask((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    getCategories()
      .then((res) => {
        setCategories(res.data);
        if (res.data.length > 0) {
          setTask((prev) => ({ ...prev, category: res.data[0]._id }));
        }
      })
      .catch((err) => console.error("Error loading categories:", err));

    getUsers()
      .then((res) => setUsers(res.data))
      .catch((err) => console.error("Error loading users:", err));
  }, []);

  const resetForm = () => {
    setTask({
      name: "",
      category: categories[0]?._id || "",
      description: "",
      due_date: new Date().toISOString().split("T")[0],
      repeat_mode: "once",
      priority: "medium",
      status: "open",
      assignee: "",
      points: 0,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (task.assignee === user._id && !canTakeTasks) {
      toast.error(
        "Du kannst keine weiteren Aufgaben übernehmen. Du hast bereits 20 Punkte mehr als mindestens ein:e andere:r Benutzer:in."
      );
      return;
    }

    // prevent assigning to blocked users
    if (task.assignee && isAssigneeBlocked(task.assignee)) {
      toast.error(
        "Diese:r Benutzer:in hat bereits 20+ Punkte mehr als der/die niedrigste Benutzer:in und kann keine neuen Aufgaben erhalten!"
      );
      return;
    }

    const payload = {
      ...task,
      assignee: task.assignee === "" ? null : task.assignee,
      category: task.category,
    };

    try {
      await createTask(payload);
      onTaskCreated();
      resetForm();
      toast.success("Aufgabe erfolgreich erstellt");
    } catch (err) {
      console.error("Error creating task:", err.response?.data || err.message);
      alert("Fehler beim Erstellen der Aufgabe");
    }
  };

  const styles = {
    card: {
      padding: 20,
      borderRadius: 14,
      boxShadow: "0 8px 20px rgba(0,0,0,0.04)",
      marginBottom: 20,
    },
    field: {
      width: "90%",
      padding: "10px 12px",
      borderRadius: 12,
      border: "1px solid #E0E0E0",
      outline: "none",
      marginBottom: 12,
      fontSize: ".95rem",
    },
    label: {
      fontWeight: 600,
      marginBottom: 4,
      display: "block",
      fontSize: ".9rem",
    },
    textarea: {
      width: "90%",
      minHeight: 80,
      padding: "10px 12px",
      borderRadius: 12,
      border: "1px solid #E0E0E0",
      outline: "none",
      marginBottom: 12,
      resize: "vertical",
      fontSize: ".95rem",
    },
    button: {
      background: "#1976D2",
      color: "white",
      border: "none",
      padding: "10px 16px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 600,
      transition: "background .12s ease",
    },
    warning: {
      background: "#FDECEA",
      border: "1px solid #F9C6C0",
      color: "#C62828",
      padding: "12px 14px",
      borderRadius: 12,
      marginBottom: 20,
      fontWeight: 600,
    },
  };

  return (
    <div style={styles.card}>
      {!canTakeTasks && (
        <div style={styles.warning}>
          ⚠️ Du kannst derzeit keine neuen Aufgaben erstellen, die dir
          zugewiesen sind.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label style={styles.label}>Aufgabenname</label>
        <input
          style={styles.field}
          name="name"
          placeholder="Aufgabenname"
          value={task.name}
          onChange={handleChange}
          required
        />

        <label style={styles.label}>Kategorie</label>
        <select
          style={styles.field}
          name="category"
          value={task.category}
          onChange={handleChange}
          required
        >
          <option value="">-- Kategorie --</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {categoryMap[c.name] || c.name}
            </option>
          ))}
        </select>

        <label style={styles.label}>Beschreibung</label>
        <textarea
          style={styles.textarea}
          name="description"
          placeholder="Beschreibung"
          value={task.description}
          onChange={handleChange}
        />

        <label style={styles.label}>Fälligkeitsdatum</label>
        <input
          style={styles.field}
          id="due_date"
          name="due_date"
          type="date"
          value={task.due_date}
          onChange={handleChange}
          required
        />

        <label style={styles.label}>Priorität</label>
        <select
          style={styles.field}
          name="priority"
          value={task.priority}
          onChange={handleChange}
        >
          <option value="low">Niedrig</option>
          <option value="medium">Mittel</option>
          <option value="high">Hoch</option>
        </select>

        <label style={styles.label}>Status</label>
        <select
          style={styles.field}
          name="status"
          value={task.status}
          onChange={handleChange}
          required
        >
          <option value="open">Offen</option>
          <option value="in_progress">In Bearbeitung</option>
          <option value="done">Erledigt</option>
        </select>

        <label style={styles.label}>Wiederholung</label>
        <select
          style={styles.field}
          name="repeat_mode"
          value={task.repeat_mode}
          onChange={handleChange}
        >
          <option value="once">Einmalig</option>
          <option value="daily">Täglich</option>
          <option value="weekly">Wöchentlich</option>
        </select>

        <label style={styles.label}>Zuweisung</label>
        <select
          style={styles.field}
          name="assignee"
          value={task.assignee}
          onChange={handleChange}
        >
          {task.assignee && isAssigneeBlocked(task.assignee) && (
            <div style={styles.warning}>
              ⚠️ Diese:r Benutzer:in kann derzeit keine Aufgaben übernehmen
            </div>
          )}

          <option value="">-- Zuweisen an --</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {capitalize(u.name) || capitalize(u.username)}
            </option>
          ))}
        </select>

        <label style={styles.label}>Punkte</label>
        <select
          style={styles.field}
          name="points"
          value={task.points || 0}
          onChange={handleChange}
        >
          <option value="0">0 Punkte</option>
          <option value="1">1 Punkt</option>
          <option value="2">2 Punkte</option>
          <option value="3">3 Punkte</option>
          <option value="4">4 Punkte</option>
          <option value="5">5 Punkte</option>
        </select>

        <button
          type="submit"
          style={styles.button}
          onMouseOver={(e) => (e.currentTarget.style.background = "#1565C0")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#1976D2")}
        >
          Aufgabe hinzufügen
        </button>
      </form>
    </div>
  );
}
