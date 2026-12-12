import React, { useState, useEffect } from "react";
import {
  getLatestShoppingList,
  getShoppingLists,
  createShoppingList,
} from "../api";
import regression from "regression";
import "./ShoppingList.css";

function ShoppingList() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [latestList, setLatestList] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      await fetchLatestList();
      await fetchHistory();
    } catch (error) {
      console.error("Fehler beim Laden der Daten:", error);
      setError("Fehler beim Laden der Daten");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLatestList = async () => {
    try {
      const res = await getLatestShoppingList();
      setLatestList(res.data);
    } catch {
      setLatestList(null);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await getShoppingLists();
      setHistory(res.data);
    } catch {
      setHistory([]);
    }
  };

  const addItem = (e) => {
    e.preventDefault();
    if (!name || quantity < 1 || price < 0) {
      setError("Bitte fülle alle Felder korrekt aus");
      return;
    }
    setItems([...items, { name, quantity: Number(quantity), price: Number(price) }]);
    setName("");
    setQuantity("");
    setPrice("");
    setError("");
  };

  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const saveList = async () => {
    if (items.length === 0) {
      setError("Die Einkaufsliste ist leer");
      return;
    }
    setIsLoading(true);
    try {
      await createShoppingList(items);
      setItems([]);
      await fetchLatestList();
      await fetchHistory();
      setError("");
    } catch (err) {
      setError("Fehler beim Speichern!");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getPrediction = () => {
    if (history.length < 2) return null;
    try {
      const sorted = [...history].sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );
      const data = sorted.map((entry, i) => [i, entry.total]);
      const result = regression.linear(data);
      const prediction = result.predict(data.length)[1];
      return Math.max(0, prediction);
    } catch (e) {
      console.error("Regression error:", e);
      return null;
    }
  };

  if (isLoading) {
    return (
      <div className="shop-page shop-loader">
        <p>Lade Daten...</p>
      </div>
    );
  }

  return (
    <div className="shop-page">
      {/* New List */}
      <div className="card">
        <h2 className="card-title">Neue Einkaufsliste</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={addItem} className="shop-form">
          <div className="field">
            <label className="label">Artikelname</label>
            <input
              className="input"
              type="text"
              placeholder="z. B. Milch"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid2">
            <div className="field">
              <label className="label">Menge</label>
              <input
                className="input"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="label">Preis (€)</label>
              <input
                className="input"
                type="text"
                min="0"
                step="0.10"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-green">
            Artikel hinzufügen
          </button>
        </form>

        {items.length > 0 ? (
          <div className="current-list">
            <h3 className="section-title">Aktuelle Artikel</h3>
            <ul className="items">
              {items.map((item, idx) => (
                <li key={idx} className="item">
                  <div className="item-info">
                    <div className="item-name">{item.name}</div>
                    <div className="item-sub">
                      {item.quantity} × {item.price.toFixed(2)} €
                    </div>
                    <div className="item-total">
                      = {(item.quantity * item.price).toFixed(2)} €
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(idx)}
                    className="icon-btn"
                    aria-label="Artikel entfernen"
                    title="Entfernen"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            <div className="total-row">
              <div className="total">Gesamtsumme: {total.toFixed(2)} €</div>
              <button
                onClick={saveList}
                disabled={isLoading}
                className="btn btn-blue"
              >
                {isLoading ? "Speichern..." : "Liste speichern"}
              </button>
            </div>
          </div>
        ) : (
          <div className="empty">
            <p>Noch keine Artikel hinzugefügt</p>
            <p>Füge Artikel oben hinzu, um zu beginnen</p>
          </div>
        )}
      </div>

      {/* Last List */}
      {latestList && (
        <div className="card card-warm">
          <h2 className="card-title">Letzte Einkaufsliste</h2>
          <div className="muted">
            <strong>Datum:</strong>{" "}
            {new Date(latestList.date).toLocaleDateString("de-DE", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>

          <ul className="latest-items">
            {latestList.items.map((item, idx) => (
              <li key={idx} className="latest-item">
                <span>{item.name}</span>
                <span>
                  {item.quantity} × {item.price.toFixed(2)} €
                </span>
              </li>
            ))}
          </ul>

          <div className="latest-total">
            Gesamtsumme: {latestList.total.toFixed(2)} €
          </div>
        </div>
      )}

      {/* Prediction */}
      <div className="card card-softgreen">
        <h2 className="card-title">Ausgabenprognose</h2>
        <p className="muted">
          Basierend auf {history.length} gespeicherten Einkaufslisten
        </p>

        {getPrediction() !== null ? (
          <div>
            <div className="prediction">
              <div className="prediction-label">
                Voraussichtliche Gesamtsumme:
              </div>
              <div className="prediction-value">
                {getPrediction().toFixed(2)} €
              </div>
            </div>

            <div className="footnote">
              <p>
                <strong>Wie wird berechnet?</strong>
              </p>
              <p>
                Wir analysieren die Entwicklung deiner Ausgaben über{" "}
                {history.length} Einkaufslisten.
              </p>
            </div>
          </div>
        ) : (
          <div className="prediction-empty">
            <p>Wir benötigen mindestens 2 Einkaufslisten für eine Prognose.</p>
            <p>Speichere deine aktuelle Liste, um zu beginnen.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ShoppingList;
