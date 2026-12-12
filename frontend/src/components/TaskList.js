import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { deleteTask as deleteTaskApi } from "../api";
import "./TaskList.css"; 

function TaskList({
  user,
  setUser,
  pointsSummary,
  fetchPointsSummary,
  canTakeTasks,
  isAssigneeBlocked
}) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editData, setEditData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const priorityMap = { low: "Niedrig", medium: "Mittel", high: "Hoch" };
  const repeatMap = {
    once: "Einmalig",
    daily: "Täglich",
    weekly: "Wöchentlich",
  };
  const statusMap = {
    open: "Offen",
    in_progress: "In Bearbeitung",
    done: "Erledigt",
  };
  const categoryMap = {
    kueche: "Küche",
    bad: "Bad",
    wohnzimmer: "Wohnzimmer",
    schlafzimmer: "Schlafzimmer",
    verwaltung: "Verwaltung",
    einkaufen: "Einkaufen",
    allgemein: "Allgemein",
    sonstiges: "Sonstiges",
  };

  const capitalize = (s) =>
    s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
  const getMinPoints = () =>
    Math.min(...(pointsSummary || []).map((u) => u.points || 0));

  const getAssigneeName = (assignee) => {
    if (!assignee) return "Nicht zugewiesen";
    if (typeof assignee === "object" && assignee !== null) {
      const name = assignee.name || assignee.username || "Nicht zugewiesen";
      return capitalize(name);
    }
    const u = users.find((u) => u._id === assignee);
    return u ? capitalize(u.name || u.username) : "Nicht zugewiesen";
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        await Promise.all([fetchTasks(), fetchUsers(), fetchCategories()]);
      } catch (err) {
        setError("Fehler beim Laden der Daten");
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (tasks.length > 0) fetchPointsSummary();
  }, [tasks, fetchPointsSummary]);

  const fetchTasks = async () => {
    const res = await axios.get("/api/tasks");
    setTasks(res.data || []);
  };
  const fetchUsers = async () => {
    const res = await axios.get("/api/users");
    setUsers(res.data || []);
  };
  const fetchCategories = async () => {
    const res = await axios.get("/api/categories");
    setCategories(res.data || []);
  };

  const startEditing = (task) => {
    setEditingTaskId(task._id);
    setEditData({
      name: task.name || "",
      description: task.description || "",
      priority: task.priority || "medium",
      status: task.status || "open",
      repeat_mode: task.repeat_mode || "once",
      due_date: task.due_date
        ? task.due_date.split("T")[0]
        : new Date().toISOString().split("T")[0],
      assignee: task.assignee?._id || task.assignee || "",
      points: task.points || 0,
      category: task.category?._id || task.category || "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "assignee" && value === user?._id && !canTakeTasks) {
      toast.error(
        "Du kannst keine weiteren Aufgaben übernehmen. Du hast bereits 20 Punkte mehr als mindestens ein:e andere:r Benutzer:in."
      );
      return;
    }

    if (name === "assignee") {
      if (value && isAssigneeBlocked(value)) {
        toast.error(
          "Diese:r Benutzer:in hat bereits 20+ Punkte mehr als der/die niedrigste Benutzer:in und kann keine Aufgaben erhalten!"
        );
        return;
      }
    }
    setEditData((p) => ({ ...p, [name]: value }));
  };

  const saveEdit = async () => {
    try {

        // Pre-save validation
      if (editData.assignee && isAssigneeBlocked(editData.assignee)) {
        toast.error(
          "Zuweisung nicht möglich: Diese:r Benutzer:in hat bereits 20+ Punkte mehr als der/die niedrigste Benutzer:in!"
        );
        return;
      }
      const fields = [
        "name",
        "description",
        "due_date",
        "category",
        "priority",
        "status",
        "repeat_mode",
        "assignee",
        "points",
      ];
      const data = {};
      for (const f of fields) {
        if (f in editData) {
          let v = editData[f];
          if (f === "assignee") v = v === "" || v === "null" ? null : v;
          if (f === "due_date")
            v = v ? new Date(v).toISOString() : new Date().toISOString();
          if (f === "points") v = parseInt(v) || 0;
          data[f] = v;
        }
      }
      await axios.put(`/api/tasks/${editingTaskId}`, data);
      setEditingTaskId(null);
      await fetchTasks();
      toast.success("Aufgabe erfolgreich gespeichert");
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        (err.response?.data?.errors || []).join(", ") ||
        "Fehler beim Speichern";
      toast.error(msg);
    }
  };

  const cancelEdit = () => setEditingTaskId(null);

  const deleteTask = async () => {
    if (!window.confirm("Möchten Sie diese Aufgabe wirklich löschen?")) return;
    try {
      await deleteTaskApi(editingTaskId);
      setEditingTaskId(null);
      await fetchTasks();
      toast.success("Aufgabe erfolgreich gelöscht");
    } catch (err) {
      console.error(err);
      toast.error("Fehler beim Löschen der Aufgabe");
    }
  };

  async function toggleTaskCompletion(task) {
    try {
      const updatedStatus = task.status === "done" ? "open" : "done";
      await axios.put(`/api/tasks/${task._id}`, {
        status: updatedStatus,
        assignee: task.assignee?._id || task.assignee || null,
        points: task.points || 0,
      });
      await fetchTasks();
      if (user) {
        const userRes = await axios.get(`/api/users/${user._id}`);
        const updatedUser = userRes.data;
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error(err);
      alert("Fehler beim Aktualisieren der Aufgabe");
    }
  }

  const usersById = useMemo(() => {
    const m = {};
    users.forEach((u) => (m[u._id] = u));
    return m;
  }, [users]);

  const categoriesById = useMemo(() => {
    const m = {};
    categories.forEach((c) => (m[c._id] = c));
    return m;
  }, [categories]);

  const getCategoryDisplay = (t) => {
    // t.category kann Objekt oder ID sein
    const raw =
      typeof t.category === "object" && t.category !== null
        ? t.category.name || ""
        : categoriesById[t.category]?.name || "";

    // falls du eine deutsche Map hast (categoryMap), anwenden:
    return (categoryMap?.[raw] || raw || "").toLowerCase();
  };

  const getAssigneeDisplay = (t) => {
    // t.assignee kann Objekt oder ID sein
    const obj =
      typeof t.assignee === "object" && t.assignee !== null
        ? t.assignee
        : usersById[t.assignee];

    const plain = obj ? obj.name || obj.username || "" : "";
    return plain.toLowerCase();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tasks;

    return tasks.filter((t) => {
      const name = (t.name || "").toLowerCase();
      const desc = (t.description || "").toLowerCase();
      const cat = getCategoryDisplay(t);
      const assignee = getAssigneeDisplay(t);

      return (
        name.includes(q) ||
        desc.includes(q) ||
        cat.includes(q) ||
        assignee.includes(q)
      );
    });
  }, [tasks, search, usersById, categoriesById, categories, users]);

  const doneTasks = filtered.filter((t) => t.status === "done");
  const openTasks = filtered
    .filter((t) => t.status !== "done")
    .sort((a, b) => {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date) - new Date(b.due_date);
    });

  if (loading) return <p className="tasklist-loading">Lade Daten…</p>;
  if (error) return <p className="tasklist-error">{error}</p>;

  const renderEditForm = () => (
    <div className="tl-edit-form">
      <div className="tl-edit-form__header">
        <h4>Aufgabe bearbeiten</h4>
        <span className="tl-edit-form__sub">
          Passe Details, Termin & Zuweisung an
        </span>
      </div>

      {/* Titel & Kategorie */}
      <div className="tl-grid-2">
        <div className="tl-field">
          <label className="tl-label">Titel</label>
          <input
            className="tl-input"
            name="name"
            value={editData.name}
            onChange={handleChange}
            placeholder="Aufgabenname"
          />
        </div>

        <div className="tl-field">
          <label className="tl-label">Kategorie</label>
          <select
            className="tl-select"
            id="category"
            name="category"
            value={editData.category}
            onChange={handleChange}
            required
          >
            <option value="">— Kategorie —</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {categoryMap[c.name] || c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Beschreibung */}
      <div className="tl-field">
        <label className="tl-label">Beschreibung</label>
        <textarea
          className="tl-textarea"
          name="description"
          value={editData.description}
          onChange={handleChange}
          placeholder="Was ist zu tun?"
        />
      </div>

      {/* Termin, Prio, Status, Wiederholung */}
      <div className="tl-grid-4">
        <div className="tl-field">
          <label className="tl-label">Fälligkeitsdatum</label>
          <input
            className="tl-input"
            name="due_date"
            type="date"
            value={editData.due_date}
            onChange={handleChange}
          />
        </div>

        <div className="tl-field">
          <label className="tl-label">Priorität</label>
          <select
            className="tl-select"
            name="priority"
            value={editData.priority}
            onChange={handleChange}
          >
            <option value="low">Niedrig</option>
            <option value="medium">Mittel</option>
            <option value="high">Hoch</option>
          </select>
        </div>

        <div className="tl-field">
          <label className="tl-label">Status</label>
          <select
            className="tl-select"
            name="status"
            value={editData.status}
            onChange={handleChange}
          >
            <option value="open">Offen</option>
            <option value="in_progress">In Bearbeitung</option>
            <option value="done">Erledigt</option>
          </select>
        </div>

        <div className="tl-field">
          <label className="tl-label">Wiederholung</label>
          <select
            className="tl-select"
            name="repeat_mode"
            value={editData.repeat_mode}
            onChange={handleChange}
          >
            <option value="once">Einmalig</option>
            <option value="daily">Täglich</option>
            <option value="weekly">Wöchentlich</option>
          </select>
        </div>
      </div>

      {/* Zuweisung & Punkte */}
      <div className="tl-grid-2">
        <div className="tl-field">
          <label className="tl-label">Zugewiesen an</label>
          <select
            className="tl-select"
            name="assignee"
            value={editData.assignee || ""}
            onChange={handleChange}
          >
            <option value="">Nicht zugewiesen</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {capitalize(u.name) || capitalize(u.username)}
              </option>
            ))}
          </select>
        </div>

        <div className="tl-field">
          <label className="tl-label">Punkte</label>
          <select
            className="tl-select"
            name="points"
            value={editData.points || 0}
            onChange={handleChange}
          >
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "Punkt" : "Punkte"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Aktionen */}
      <div className="tl-actions">
        <button onClick={saveEdit} className="tl-btn tl-btn--success">
          Speichern
        </button>
        <button onClick={cancelEdit} className="tl-btn tl-btn--ghost">
          Abbrechen
        </button>
        <button onClick={deleteTask} className="tl-btn tl-btn--danger">
          Löschen
        </button>
      </div>
    </div>
  );

  const cardClass = (task) => {
    const base = "task-card";
    if (task.status === "done") return `${base} task-card--done`;
    if (task.status === "in_progress") return `${base} task-card--progress`;
    return base;
  };

  const renderTaskItem = (task) => {
    const overdue =
      task.due_date &&
      new Date(task.due_date) < new Date() &&
      task.status !== "done";

    return (
      <li
        key={task._id}
        className={cardClass(task)}
        onClick={() => !editingTaskId && startEditing(task)}
        onMouseEnter={(e) =>
          (e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.06)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.04)")
        }
      >
        {editingTaskId === task._id ? (
          renderEditForm()
        ) : (
          <>
            <div className="task-card__header">
              <div className="task-card__name">{task.name}</div>
              <div className="task-card__badges">
                <span className={`badge badge--${task.priority}`}>
                  {priorityMap[task.priority] || "—"}
                </span>
                <span className={`badge badge--${task.status}`}>
                  {statusMap[task.status] || "—"}
                </span>
              </div>
            </div>

            <p className="task-card__desc">{task.description || "—"}</p>

            <div className="task-card__meta">
              <span className="pill">
                📦{" "}
                {categoryMap[task.category?.name] ||
                  task.category?.name ||
                  "Kategorie"}
              </span>
              <span className="pill">
                📅{" "}
                {task.due_date
                  ? new Date(task.due_date).toLocaleDateString()
                  : "Kein Datum"}
                {overdue ? " • überfällig" : ""}
              </span>
              <span className="pill">👤 {getAssigneeName(task.assignee)}</span>
              <span className="pill">⭐ {task.points || 0} Punkte</span>
              <span className="pill">
                🔁 {repeatMap[task.repeat_mode] || "—"}
              </span>
            </div>

            <div className="tl-btn-row tl-btn-row--gap">
              <button
                className={`tl-btn ${
                  task.status === "done" ? "tl-btn--success" : "tl-btn--primary"
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTaskCompletion(task);
                }}
              >
                {task.status === "done" ? "Erledigt" : "Als erledigt markieren"}
              </button>

              <button
                className="tl-btn tl-btn--ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  startEditing(task);
                }}
              >
                Bearbeiten
              </button>
            </div>
          </>
        )}
      </li>
    );
  };

  return (
    <div className="tasklist-page">
      <div className="tasklist-header">
        <h2 className="tasklist-title">Aufgabenliste</h2>
        <input
          className="tasklist-search"
          placeholder="Suchen (Name, Kategorie, Beschreibung)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {user && (
        <div className="tl-banner tl-banner--info">
          Angemeldet als{" "}
          <strong>{capitalize(user.name || user.username)}</strong>. Punkte:{" "}
          <strong>{user.points ?? 0}</strong>
        </div>
      )}

      {!canTakeTasks && (
        <div className="tl-banner tl-banner--warn">
          ⚠️ Fairness-Warnung: Du hast {user?.points ?? 0} Punkte, der
          niedrigste Punktestand ist {getMinPoints()}. Du kannst aktuell keine
          neuen Aufgaben übernehmen.
        </div>
      )}

      <section className="tasklist-section">
        <div className="tasklist-section__title">
          Offene Aufgaben ({openTasks.length})
        </div>
        {openTasks.length === 0 ? (
          <p className="tl-subtle">Keine offenen Aufgaben</p>
        ) : (
          <ul className="tasklist-list">
            {openTasks.map((t) => renderTaskItem(t))}
          </ul>
        )}
      </section>

      <section className="tasklist-section">
        <div className="tasklist-section__title">
          Erledigte Aufgaben ({doneTasks.length})
        </div>
        {doneTasks.length === 0 ? (
          <p className="tl-subtle">Keine erledigten Aufgaben</p>
        ) : (
          <ul className="tasklist-list tasklist-list--dim">
            {doneTasks.map((t) => renderTaskItem(t))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default TaskList;
