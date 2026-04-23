# 🎓 Student Grievance Management System

A full-stack **MERN** application for managing student grievances in a college environment.

## 🔗 Live Deployment
- **Frontend (Render):** _Add your Render frontend URL here_
- **Backend API (Render):** _Add your Render backend URL here_
- **GitHub Repository:** _Add your GitHub repo URL here_

---

## 🚀 Features

### Student Authentication
- Secure **Registration** with bcrypt password hashing
- **JWT-based Login** with 7-day token expiry
- Protected routes — unauthenticated access redirects to login

### Grievance Management
- **Submit** a new grievance (Title, Description, Category, Date, Status)
- **View all** grievances in a searchable, scrollable list
- **View by ID** — detailed modal view
- **Update** grievance (title, description, category, status)
- **Delete** grievance with ownership check
- **Search** grievances by title keyword

### Dashboard
- Live statistics (Total / Pending / Resolved)
- Beautiful dark-themed UI with glassmorphism
- Responsive design for mobile and desktop

---

## 🏗️ Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, Vite, React Router v6     |
| Styling   | Vanilla CSS (custom design system)  |
| API calls | Axios with JWT interceptor          |
| Backend   | Node.js, Express.js                 |
| Database  | MongoDB Atlas + Mongoose            |
| Auth      | bcryptjs + JSON Web Token           |
| Toasts    | react-hot-toast                     |

---

## 📁 Project Structure

```
AIFSD MSE-2/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Register & Login
│   │   └── grievanceController.js # CRUD operations
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT protection
│   ├── models/
│   │   ├── Student.js            # Student schema
│   │   └── Grievance.js          # Grievance schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── grievanceRoutes.js
│   ├── utils/generateToken.js
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/api.js            # Axios client
    │   ├── context/AuthContext.jsx
    │   ├── components/PrivateRoute.jsx
    │   ├── pages/
    │   │   ├── Register.jsx
    │   │   ├── Login.jsx
    │   │   └── Dashboard.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    └── vite.config.js
```

---

## 🔌 API Endpoints

| Method | Endpoint                          | Auth | Description              |
|--------|-----------------------------------|------|--------------------------|
| POST   | `/api/register`                   | ❌   | Register a new student   |
| POST   | `/api/login`                      | ❌   | Login student            |
| POST   | `/api/grievances`                 | ✅   | Submit grievance         |
| GET    | `/api/grievances`                 | ✅   | Get all grievances       |
| GET    | `/api/grievances/search?title=xyz`| ✅   | Search by title          |
| GET    | `/api/grievances/:id`             | ✅   | Get grievance by ID      |
| PUT    | `/api/grievances/:id`             | ✅   | Update grievance         |
| DELETE | `/api/grievances/:id`             | ✅   | Delete grievance         |

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/grievance-management-system.git
cd grievance-management-system
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env — add your MONGO_URI and JWT_SECRET
npm install
npm run dev        # Runs on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev        # Runs on http://localhost:3000
```

---

## 🌐 Deployment on Render

### Backend
1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect GitHub repo → select `backend/` as root directory
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add Environment Variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`

### Frontend
1. Create a new **Static Site** on Render
2. Connect GitHub repo → select `frontend/` as root directory
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add Environment Variable: `VITE_API_URL=https://your-backend.onrender.com/api`

---

## 👤 Author
Student — AIFSD MSE-2 Project
