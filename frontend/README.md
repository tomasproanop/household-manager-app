# Household Management App (Haushaltmanagement-App)

## Einführung (German)
Die Haushaltmanagement-App ist eine moderne Webanwendung zur Organisation und Verwaltung gemeinsamer Haushaltsaufgaben und Finanzen. Sie richtet sich an Wohngemeinschaften, Familien oder Paare, die ihre Aufgaben, Einkäufe und das Haushaltsbudget effizient und transparent koordinieren möchten.

### Funktionen im Überblick
- **Aufgabenverwaltung**: Aufgaben können erstellt, zugewiesen und abgehakt werden. Ein Fairness-System sorgt für eine gerechte Verteilung.
- **Einkaufsliste**: Nutzer:innen können gemeinsam Einkaufslisten führen, Artikel mit Menge und Preis hinzufügen und die Gesamtsumme berechnen lassen. Die App speichert vergangene Listen und zeigt die letzte Liste an.
- **Budget-Tracker**: Übersichtliche Darstellung der Ausgaben zur Kontrolle des Haushaltsbudgets.
- **Ausgabenprognose (AI)**: Prognose der nächsten Gesamtsumme basierend auf vergangenen Einkaufslisten.
- **Benutzerverwaltung**: Registrierung, Login und Punktesystem für erledigte Aufgaben.

**Technologie-Stack**:
- Frontend: React
- Backend: Node.js/Express
- Datenbank: MongoDB

**Ziel**: Unterstützung bei fairer Aufgabenverteilung, Ausgabenkontrolle und Verbesserung der Zusammenarbeit.

---

## Introduction (English)
The Household Management App is a modern web application for organizing and managing shared household tasks and finances. It is designed for shared apartments, families, or couples who want to efficiently and transparently coordinate tasks, shopping, and household budgets.

### Feature Overview
- **Task Management**: Create, assign, and check off tasks. A fairness system ensures equitable distribution.
- **Shopping List**: Collaborative list management with items (quantity/price), total calculation, and storage of past lists (most recent always shown).
- **Budget Tracker**: Clear expense visualization for budget control.
- **Expense Forecast (AI)**: Predicts next total sum based on historical shopping lists.
- **User Management**: Registration, login, and points system for completed tasks.

**Tech Stack**:
- Frontend: React
- Backend: Node.js/Express
- Database: MongoDB

**Goal**: Help households distribute tasks/shopping fairly, control expenses, and improve collaboration.

---

## Projektstart-Anleitung / Project Startup Guide

### Voraussetzungen / Requirements
- VPN-Zugang bei Remote-Zugriff (HTW-Netz) / VPN access for remote use (HTW network)
- 2FA-App (z.B. 2FAS Auth) / 2FA app (e.g. 2FAS Auth)
- Node.js installiert / Node.js installed

### Installation
```bash
# Backend
cd backend
npm install
cd ..

# Frontend
cd frontend
npm install
npm install regression
cd ..
```

### Anwendung starten / Running the Application
1. **Backend starten / Start Backend**:
   ```bash
   cd backend
   npm start
   ```
   - *Hinweis/Note*: Bei Remote-Zugriff VPN & 2FA erforderlich / VPN & 2FA required for remote access

2. **VPN verbinden (nur Remote) / Connect VPN (remote only)**:
   - Anwendung/App: [OpenVPN Connect](https://rz.htw-berlin.de/anleitungen/vpn)
   - 2FA-Code über Authenticator-App generieren / Generate 2FA code via authenticator app

3. **Frontend starten / Start Frontend**:
   ```bash
   cd frontend
   npm start
   ```
   - Erreichbar unter / Accessible at: `http://localhost:3000`

### Bekanntes Problem / Known Issue

Remark:
As a Windows user, I encountered an issue when starting the frontend with npm start while already connected to the HTW network via OpenVPN Connect. In this case, the frontend would not start.
Without VPN, the frontend could start — but then the backend/database connection would not work. Whether this issue is specific to my setup or affects other users is unknown.

> **Windows-spezifisch / Windows-specific**  
> Frontend startet nicht bei aktiver VPN-Verbindung.  
> **Workaround**:
> 1. Frontend ohne VPN starten
> 2. VPN aktivieren
> 3. Backend starten
> 
> Frontend fails to start with active VPN connection.  
> **Solution**:  
> 1. Start frontend without VPN  
> 2. Enable VPN  
> 3. Start backend*

---

> **Hinweis zur Datenbank / Database Note**  
> Lokaler HTW-Zugang benötigt kein VPN / On-campus access doesn't require VPN