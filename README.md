# CampusConnect 🗺️

> A map-first campus companion built for the CODE FLUX hackathon to make campus navigation and everyday student services easier.

## 🎯 Problem

Large university campuses can be difficult to navigate, especially for new students and hostel residents. Students also have to rely on separate channels to discover campus events or find lost items.

## 💡 Solution

**CampusConnect** brings key campus services together in one student-focused application:

- 🧭 Campus navigation with live location
- 📅 Campus events with admin approval
- 🔎 Lost & Found with map locations
- 🤖 Campus Assistant chatbot
- 📱 Android app built from the React application

## ✨ Features

### 🧭 Campus Navigation
- Interactive campus map
- GPS-based My Location
- Walking routes to campus destinations
- Event and Lost & Found locations can be used as navigation destinations

### 📅 Events
- Students can submit campus events
- Events remain pending until admin approval
- Approved events appear on the Events page and map
- Multiple event categories are supported

### 🔎 Lost & Found
- Report lost or found items
- Add item description, location and contact number
- Display reported items on the campus map
- Reports expire after 7 days
- Only the original reporter can mark their report as found

### 🤖 Campus Assistant
- Answers common campus questions
- Helps users find campus locations
- Provides information about Events and Lost & Found
- Includes an optional AI fallback using an OpenAI-compatible API

### 🛡️ Admin
- Separate admin access
- Review and approve/reject submitted events
- Keeps public event information moderated

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI |
| Vite | Development and build tooling |
| JavaScript | Application logic |
| Leaflet / React-Leaflet | Interactive maps |
| OpenStreetMap | Map data |
| Leaflet Routing Machine | Route display |
| OSRM | Route calculation |
| Capacitor | Android packaging |
| Android Studio | Android build and testing |
| localStorage | Prototype data persistence |

## 🏗️ Project Structure

```text
campus-connect/
├── android/
├── public/
│   ├── lost-found-icon.png
│   └── aman.jpg
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── LostFound.jsx
│   ├── LostFound.css
│   ├── Events.jsx
│   ├── Admin.jsx
│   ├── Login.jsx
│   ├── Login.css
│   ├── Chatbot.jsx
│   └── Chatbot.css
├── .gitignore
├── package.json
└── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js
- npm
- Android Studio for Android builds

### Install dependencies
```bash
npm install
```

### Run the web application
```bash
npm run dev
```

### Build the web application
```bash
npm run build
```

### Sync with Android
```bash
npx cap sync
```

### Open in Android Studio
```bash
npx cap open android
```

### Build a debug APK

Windows PowerShell:
```powershell
npm run build
npx cap sync
cd android
.\gradlew assembleDebug
```

## 🔐 Prototype Authentication

The current hackathon prototype includes demo authentication.

**Admin**
- Email: `admin@campusconnect.com`
- Password: `Admin@123`

**Student**
- Email: `student@demo.com`
- Password: `student123`

> These are demo credentials for the prototype and should not be used in production.

## 📍 Navigation Architecture

```text
Phone GPS
   ↓
Current latitude / longitude
   ↓
Campus destination coordinates
   ↓
OSRM routing service
   ↓
Leaflet Routing Machine
   ↓
Walking route displayed on campus map
```

## 💾 Current Data Architecture

This hackathon version uses browser/device-local storage for prototype persistence.

For production, the application would use a centralized backend, secure authentication, a cloud database, real-time synchronization, API-based data access, and stronger moderation/security controls.

## 🔮 Future Scope

- Real-time crowd information
- Live location sharing
- Improved automatic rerouting
- Campus safety alerts
- Smart campus navigation
- Bike and golf-cart routes
- Better offline map support
- University system integration
- Centralized real-time backend
- Production-grade authentication

## 🏆 Hackathon

**CODE FLUX — 36-Hour Student Hackathon**

**Domain:** Campus Life & Student Experience

## 👥 Team

Add your team members here:

- Member 1 — Role
- Member 2 — Role
- Member 3 — Role
- Member 4 — Role

## 📸 Screenshots

Add screenshots of:
1. Campus map
2. My Location
3. Navigation
4. Events
5. Lost & Found
6. Campus Assistant
7. Admin panel
8. Android app

---

Made with ❤️ for a better campus experience.
