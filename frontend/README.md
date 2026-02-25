# Knowledge Sharing Platform — Frontend

## Approach

### Architecture Overview
A Single Page Application (SPA) built with **ReactJS + Vite** following a feature-based folder structure:
- **Context** (AuthContext) manages JWT globally
- **API layer** (axios with interceptor) centralizes all HTTP calls
- **React Router v6** handles client-side navigation with protected routes
- **Quill** rich text editor for article authoring
- **AI Assist panel** on the create/edit page for Improve, Summarize, and Tag Suggest actions

### Folder Structure
```
frontend/
├── src/
│   ├── api/
│   │   └── index.js          # Axios instance + all API functions
│   ├── context/
│   │   └── AuthContext.jsx   # JWT auth state (localStorage)
│   ├── components/
│   │   └── Navbar.jsx        # Responsive navbar with auth state
│   ├── pages/
│   │   ├── Home.jsx          # Articles grid, search & filter
│   │   ├── Login.jsx         # JWT login form
│   │   ├── Signup.jsx        # Registration form
│   │   ├── ArticleDetail.jsx # Full article view
│   │   ├── CreateEditArticle.jsx  # Quill + AI panel
│   │   └── Dashboard.jsx     # My articles management
│   ├── App.jsx               # Routing + ProtectedRoute
│   ├── main.jsx
│   └── index.css             # Global piano black & green theme styles
├── .env
├── index.html
└── README.md
```

### Key Design Decisions
- **Piano black & green theme** with a premium design system (CSS variables, glassmorphism)
- **JWT stored in localStorage**, attached via Axios request interceptor
- **ProtectedRoute** component redirects unauthenticated users to /login
- **react-quill** for rich text (HTML output stored and rendered safely)
- **AI panel** placed prominently at the top of the create/edit form
- Mock mode means AI features work out of the box without an API key

---

## AI-Assisted Features

| Feature | Trigger | What It Does |
|---------|---------|--------------|
| Improve with AI | Button in editor | Rewrites content for clarity and grammar |
| Generate Summary | Button in editor | Auto-fills summary field for article cards |
| Suggest Tags | Button in editor | Populates tags based on article content |

---

## AI Usage (Development)

| Tool | Where Used |
|------|-----------|
| Claude (Antigravity) | Initial project scaffolding, component structure, and API design suggestions |
| GitHub Copilot | Inline code suggestions for React components, event handling, and styling |

### How AI Was Used

- Used AI to generate the initial project setup (Vite + React) and basic component structure, which accelerated development  
- Leveraged AI for drafting API structures and request/response formats, then integrated and refined them manually  
- Utilized AI suggestions for reusable UI components and styling patterns; final design system was manually adjusted for responsiveness and consistency  
- Applied AI assistance while implementing form validation logic, followed by manual review and customization  
- Used AI to debug frontend-backend integration issues, while ensuring fixes were properly tested and validated  

### Manual Improvements & Validation

- Implemented authentication flow and protected routes using JWT, ensuring secure access control  
- Verified and refined API interactions for article CRUD operations  
- Reviewed and improved component structure for maintainability and readability  
- Ensured proper state management and smooth data flow across the application  

### Key Takeaway

AI was used as a **development assistant** to accelerate coding, generate ideas, and reduce repetitive work.  
All AI-generated outputs were **carefully reviewed, modified, and validated** to ensure correctness, performance, and alignment with project requirements.

---

## Pages

| Route | Page | Auth Required |
|-------|------|--------------|
| / | Home - article list, search and filter | No |
| /login | Login form | No |
| /signup | Register form | No |
| /articles/:id | Full article view | No |
| /create | Create article + AI Assist | Yes |
| /edit/:id | Edit article + AI Assist | Yes (owner) |
| /dashboard | My articles (edit/delete) | Yes |

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- Backend running on http://localhost:5000

### 1. Install Dependencies
```bash
cd frontend
npm install --legacy-peer-deps
```

### 2. Environment Variables
The .env file is already configured:
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Run
```bash
npm run dev
```
Frontend starts on http://localhost:5173

Start the backend first before running the frontend.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + Vite |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Rich Text Editor | React Quill (Quill.js) |
| Notifications | React Hot Toast |
| Styling | Vanilla CSS (custom design system) |
| Auth | JWT (localStorage) |
