# Knowledge Sharing Platform — Backend

## Approach

### Architecture Overview
A RESTful API built with **Node.js + Express** following the MVC pattern:
- **Routes** → **Controllers** → **MySQL Database**
- Stateless **JWT authentication** (Bearer token)
- Transactions used for article + tags operations to ensure data consistency

### Folder Structure
```
backend/
├── src/
│   ├── config/
│   │   ├── db.js           # MySQL connection pool (mysql2)
│   │   └── schema.sql      # DB schema
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── articleController.js
│   │   └── aiController.js
│   ├── middleware/
│   │   ├── auth.js         # JWT verification middleware
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── articles.js
│   │   └── ai.js
│   └── server.js
├── .env.example
├── package.json
└── README.md
```

### Key Design Decisions
- **mysql2/promise** for async/await DB queries with connection pooling
- **bcryptjs** (cost factor 12) for password hashing
- **JWT** with 7-day expiry; client-side logout (stateless)
- Article + tag writes wrapped in **DB transactions**
- Owner-check middleware for edit/delete (403 on unauthorized)
- AI endpoints use mock by default; real OpenAI enabled via `USE_REAL_AI=true`

---

## AI Usage

| Tool | Where Used |
|------|-----------|
| **Claude (Antigravity)** | Full project scaffolding, API design, schema design |
| **GitHub Copilot** | Inline code suggestions during controller logic |

### Specifics
- AI helped generate the initial Express boilerplate and middleware patterns
- SQL queries for search (full-text with `LIKE` + joins) were designed with AI assistance
- Mock AI response logic structure was AI-suggested, then manually refined
- Authorization logic (owner check) manually reviewed and corrected

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | No | Register user |
| POST | `/api/auth/login` | No | Login → JWT |
| POST | `/api/auth/logout` | Yes | Logout |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/articles` | No | List articles (search/filter) |
| GET | `/api/articles/:id` | No | Get single article |
| GET | `/api/articles/user/mine` | Yes | My articles |
| POST | `/api/articles` | Yes | Create article |
| PUT | `/api/articles/:id` | Yes | Update article |
| DELETE | `/api/articles/:id` | Yes | Delete article |
| POST | `/api/ai/improve` | Yes | Improve content |
| POST | `/api/ai/summarize` | Yes | Generate summary |
| POST | `/api/ai/tags` | Yes | Suggest tags |

### Query Params for GET /api/articles
- `search` — searches title, content, summary
- `category` — filter by Tech, AI, Backend, Frontend, DevOps, Other
- `tag` — filter by tag name
- `page`, `limit` — pagination

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- MySQL 8.0+

### 1. Clone & Install
```bash
cd backend
npm install
```

### 2. Database Setup
```bash
# Login to MySQL and run schema
mysql -u root -p < src/config/schema.sql
```

### 3. Environment Variables
```bash
cp .env.example .env
```
Edit `.env`:
```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=knowledge_platform
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=your_openai_key  # Optional
USE_REAL_AI=false               # Set true to use real OpenAI
```

### 4. Run
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server starts on `http://localhost:5000`

### 5. Health Check
```
GET http://localhost:5000/api/health
```
