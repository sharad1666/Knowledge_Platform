---

# Knowledge Sharing Platform

A full-stack **AI-powered Knowledge Sharing Platform** that allows users to create, manage, and explore articles with AI-assisted writing features.

---

## 🚀 Architecture Overview

### Full Stack

* **Frontend:** React (Vite SPA)
* **Backend:** Node.js + Express (REST API)
* **Database:** MySQL
* **Authentication:** JWT (stateless)

### Flow

```
Frontend (React)
      ↓
API Layer (Axios)
      ↓
Backend (Express MVC)
      ↓
MySQL Database
```

---

## 📁 Project Structure

```
project-root/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── context/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── index.css
│   └── README.md
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   └── README.md
│
└── README.md   ← (This file)
```

---

## 🎯 Features

### Core Features

* User Authentication (Signup/Login with JWT)
* Create, Edit, Delete Articles
* Search & Filter Articles
* Dashboard for user-specific articles
* Rich Text Editing (Quill)

### 🤖 AI Features

* Improve content
* Generate summary
* Suggest tags

---

## 🧠 AI Usage in Development

| Tool           | Usage                           |
| -------------- | ------------------------------- |
| Claude         | Project scaffolding, API design |
| GitHub Copilot | Code suggestions                |

### How AI Helped

* Generated initial structure and boilerplate
* Suggested API formats and SQL queries
* Helped debug integration issues

### Manual Improvements

* Authentication & authorization logic
* API validation and error handling
* UI/UX refinement
* Code optimization and testing

---

## 🖥️ Frontend Details

### Tech Stack

* React 19 + Vite
* React Router v6
* Axios
* React Quill
* React Hot Toast
* Vanilla CSS (custom theme)

### Key Design Decisions

* SPA architecture
* JWT stored in `localStorage`
* Axios interceptor for auth
* Protected routes
* AI Assist panel in editor

### Pages

| Route           | Description    | Auth |
| --------------- | -------------- | ---- |
| `/`             | Home           | No   |
| `/login`        | Login          | No   |
| `/signup`       | Signup         | No   |
| `/articles/:id` | Article Detail | No   |
| `/create`       | Create Article | Yes  |
| `/edit/:id`     | Edit Article   | Yes  |
| `/dashboard`    | My Articles    | Yes  |

---

## ⚙️ Backend Details

### Tech Stack

* Node.js
* Express.js
* MySQL (mysql2)
* JWT
* bcryptjs

### Key Design Decisions

* MVC architecture
* JWT authentication (7-day expiry)
* Password hashing (bcrypt, cost 12)
* DB transactions for consistency
* Owner-based authorization
* Mock AI (default) + OpenAI support

---

## 🔌 API Reference

### Auth

| Method | Endpoint           |
| ------ | ------------------ |
| POST   | `/api/auth/signup` |
| POST   | `/api/auth/login`  |
| POST   | `/api/auth/logout` |
| GET    | `/api/auth/me`     |

### Articles

| Method | Endpoint                  |
| ------ | ------------------------- |
| GET    | `/api/articles`           |
| GET    | `/api/articles/:id`       |
| GET    | `/api/articles/user/mine` |
| POST   | `/api/articles`           |
| PUT    | `/api/articles/:id`       |
| DELETE | `/api/articles/:id`       |

### AI

| Method | Endpoint            |
| ------ | ------------------- |
| POST   | `/api/ai/improve`   |
| POST   | `/api/ai/summarize` |
| POST   | `/api/ai/tags`      |

---

## 🔍 Query Parameters

For `/api/articles`:

* `search`
* `category`
* `tag`
* `page`
* `limit`

---

## 🛠️ Setup Instructions

### 1️⃣ Backend Setup

#### Prerequisites

* Node.js v18+
* MySQL 8+

#### Install

```bash
cd backend
npm install
```

#### Database Setup

```bash
mysql -u root -p < src/config/schema.sql
```

#### Environment Variables

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=knowledge_platform
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=your_key (optional)
USE_REAL_AI=false
```

#### Run

```bash
npm run dev
```

---

### 2️⃣ Frontend Setup

#### Install

```bash
cd frontend
npm install --legacy-peer-deps
```

#### Environment

```
VITE_API_URL=http://localhost:5000/api
```

#### Run

```bash
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

## 🔐 Authentication Flow

* User logs in → receives JWT
* JWT stored in `localStorage`
* Axios attaches token to requests
* Protected routes verify authentication
* Backend validates JWT on each request

---

## 🧪 AI Modes

| Mode | Description           |
| ---- | --------------------- |
| Mock | Works without API key |
| Real | Uses OpenAI API       |

Enable real AI:

```
USE_REAL_AI=true
```

---

## 📌 Key Highlights

* Clean full-stack architecture
* AI-assisted content creation
* Secure JWT authentication
* Scalable and modular codebase
* Developer-friendly structure

---

## 📎 References

* Frontend Documentation: `frontend/README.md`
* Backend Documentation: `backend/README.md`


