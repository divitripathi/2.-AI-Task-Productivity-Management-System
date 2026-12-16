# TaskFlow AI — AI-Powered Task & Productivity Management System

A full-stack task and productivity management web application built with **React**, **Node.js**, **Express**, and **MongoDB**. Users can register, authenticate securely with JWT, manage personal tasks with search, filtering, sorting, and progress tracking, and use an AI assistant (with external API support and a built-in mock fallback) to draft task descriptions, break large tasks into actionable steps, and generate execution plans.

---

## Features

- **User Authentication & Isolation**
  - User registration and login with `bcryptjs` password hashing and JWT tokens.
  - Protected backend routes and frontend route guards.
  - Strict task ownership enforcement so users can only view, edit, or delete their own tasks.
- **Task Management (CRUD)**
  - Create, view, edit, and delete tasks with title, description, priority (`Low`, `Medium`, `High`), status (`Pending`, `In Progress`, `Completed`), category, due date, and actionable checklist steps.
  - Inline quick status updates and step checklist toggling directly from task cards.
- **Search, Filtering & Sorting**
  - Case-insensitive search across title, description, and category.
  - Filter by status, priority, and user-defined category.
  - Sort by created date, due date, or priority in ascending/descending order.
- **Dashboard Analytics**
  - Live summary cards for Total, Pending, In Progress, and Completed tasks.
  - Visual progress bar displaying overall completion percentage.
- **AI Productivity Assistant**
  - Generate a task description from a short title.
  - Break a larger task into concrete, actionable steps.
  - Suggest a structured, time-boxed task execution plan.
  - One-click creation of a new task pre-filled from AI suggestions.
  - Uses an external OpenAI-compatible API when `AI_API_KEY` is configured, and falls back to a deterministic mock AI service when no key is set or if the external request fails.
- **Responsive UI & States**
  - Clean desktop and mobile layout with loading spinners, empty states, success banners, and error handling.

---

## Technologies Used

- **Frontend:** React 19, Vite 6, React Router 7, Lucide React, CSS3
- **Backend:** Node.js (ESM), Express 4, Mongoose 8, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`
- **Database:** MongoDB

---

## Folder Structure

```text
project_syncsas/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection helper
│   │   ├── controllers/
│   │   │   ├── authController.js     # Register, login, current user
│   │   │   ├── taskController.js     # Task CRUD, search, filter, sort, stats
│   │   │   └── aiController.js       # AI assistant HTTP handlers
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT Bearer verification
│   │   │   └── errorMiddleware.js    # 404 and centralized error handler
│   │   ├── models/
│   │   │   ├── User.js               # User schema + bcrypt pre-save hook
│   │   │   └── Task.js               # Task schema + embedded action steps
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── taskRoutes.js
│   │   │   └── aiRoutes.js
│   │   ├── services/
│   │   │   └── aiService.js          # External AI client + mock AI fallback
│   │   ├── utils/
│   │   │   ├── AppError.js           # Operational error class with status code
│   │   │   ├── asyncHandler.js       # Async route error wrapper
│   │   │   └── validators.js         # Input validation helpers
│   │   ├── app.js                    # Express app configuration & routes
│   │   └── server.js                 # Server bootstrap
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AIAssistantPanel.jsx
│   │   │   ├── AlertBanner.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatsSummary.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskFilters.jsx
│   │   │   └── TaskFormModal.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Global auth state & session persistence
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js                # Shared fetch client with JWT header
│   │   │   ├── aiService.js
│   │   │   ├── authService.js
│   │   │   └── taskService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Installation Instructions

### Prerequisites
- Node.js v18+ (tested on Node v25.2.1)
- npm v9+
- Running MongoDB instance (local `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

---

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and adjust values as needed:

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Port for the Express API server | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/task_productivity_ai` |
| `JWT_SECRET` | Secret key used to sign JWT tokens | `replace_with_a_strong_random_secret_string` |
| `JWT_EXPIRES_IN` | Token expiration lifetime | `7d` |
| `CLIENT_URL` | Allowed CORS origin(s) | `http://localhost:5173` |
| `AI_PROVIDER` | Optional AI provider (`gemini` or `openai`) | `gemini` |
| `AI_API_KEY` | Optional external AI API key (leave blank for mock AI) | *(empty)* |
| `AI_BASE_URL` | Optional API base URL (`generativelanguage.googleapis.com/v1beta` for Gemini, or OpenAI-compatible URL) | `https://generativelanguage.googleapis.com/v1beta` |
| `AI_MODEL` | Model name used when `AI_API_KEY` is set | `gemini-2.5-flash` |

### Frontend (`frontend/.env`, optional)
Vite automatically proxies `/api` requests to `http://localhost:5000` during local development. To point to a separate API origin, copy `frontend/.env.example` to `frontend/.env`:

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## How to Run Frontend and Backend

Open two terminals from the project root:

**Terminal 1 — Start Backend:**
```bash
cd backend
npm run dev
```
The API server starts on `http://localhost:5000`.

**Terminal 2 — Start Frontend:**
```bash
cd frontend
npm run dev
```
The React app opens on `http://localhost:5173`.

---

## API Overview

Base URL: `/api`

### Health
- `GET /api/health` — Returns server status, MongoDB connection status, and active AI mode (`external` or `mock`).

### Authentication
- `POST /api/auth/register` — Register a new user (`name`, `email`, `password`). Returns `201`, JWT `token`, and `user`.
- `POST /api/auth/login` — Authenticate user (`email`, `password`). Returns `200`, JWT `token`, and `user`.
- `GET /api/auth/me` *(Protected)* — Returns the authenticated user profile.

### Tasks *(All Protected)*
- `GET /api/tasks` — List user's tasks with optional query params: `search`, `status`, `priority`, `category`, `sortBy` (`createdAt`, `dueDate`, `priority`), `order` (`asc`, `desc`). Also returns overall `stats` and distinct `categories`.
- `GET /api/tasks/stats` — Returns task counts (`total`, `pending`, `inProgress`, `completed`, `completionRate`) and distinct `categories`.
- `GET /api/tasks/:id` — Get a single task owned by the authenticated user.
- `POST /api/tasks` — Create a new task (`title` required; `description`, `priority`, `status`, `category`, `dueDate`, `steps` optional). Returns `201`.
- `PUT /api/tasks/:id` — Update a task owned by the authenticated user.
- `DELETE /api/tasks/:id` — Delete a task owned by the authenticated user.

### AI Assistant *(All Protected)*
- `POST /api/ai/description` — Generate a task description from `{ title, category, priority }`.
- `POST /api/ai/breakdown` — Break a task into actionable steps from `{ title, description, category }`.
- `POST /api/ai/plan` — Generate a phased execution plan from `{ title, description, priority, category, dueDate }`.

---

## Authentication Flow

1. When a user registers or logs in, the backend validates input, hashes/verifies passwords using `bcryptjs`, and issues a signed JWT containing the user's ID.
2. The frontend stores the token in `localStorage` (`taskflow_token`) and attaches `Authorization: Bearer <token>` on every API request through `frontend/src/services/api.js`.
3. On initial page load, `AuthContext` calls `GET /api/auth/me` to validate the stored token and restore the user session (clearing invalid or expired tokens automatically).
4. Protected routes on the frontend redirect unauthenticated users to `/login`, while backend `protect` middleware verifies the JWT and attaches `req.user`.
5. Every task endpoint verifies that `task.user` matches `req.user._id` and returns `403 Forbidden` if another user attempts access.

---

## Database Structure

### `User` Collection (`backend/src/models/User.js`)
- `name`: String (required, 2–80 chars)
- `email`: String (required, unique, lowercase)
- `password`: String (required, min 6 chars, hashed with bcrypt, `select: false`)
- `createdAt`, `updatedAt`: Timestamps

### `Task` Collection (`backend/src/models/Task.js`)
- `user`: ObjectId ref `User` (required, indexed)
- `title`: String (required, max 150 chars)
- `description`: String (max 2000 chars)
- `priority`: Enum (`Low`, `Medium`, `High`), default `Medium`
- `status`: Enum (`Pending`, `In Progress`, `Completed`), default `Pending`
- `category`: String (max 50 chars), default `General`
- `dueDate`: Date (nullable)
- `steps`: Array of `{ text: String, done: Boolean }`
- `createdAt`, `updatedAt`: Timestamps

---

## AI Integration and Mock Fallback

All AI calls go through the backend (`backend/src/services/aiService.js`) so API keys are never exposed to the browser:

- **External AI Mode:** If `AI_API_KEY` is configured in `backend/.env`, the backend sends structured JSON prompts using Node's native `fetch` API with a 15-second timeout—supporting both Google Gemini's native `generateContent` endpoint (`AI_PROVIDER=gemini` with `x-goog-api-key`) and OpenAI-compatible `/chat/completions` endpoints (`AI_PROVIDER=openai`).
- **Mock AI Mode:** If `AI_API_KEY` is blank or missing, the service runs a context-aware mock generator (`buildMockDescription`, `buildMockBreakdown`, `buildMockPlan`) that inspects keywords in the task title, category, priority, and due date to return realistic suggestions (`source: "mock"`).
- **Graceful Fallback:** If an external API request fails (network issue, invalid key, or rate limit), the backend logs a warning and falls back to the mock service (`source: "mock-fallback"`) with a notice message so the UI continues working smoothly.

---

## Important Implementation Decisions

- **In-code Priority & Null-Safe Due Date Sorting:** MongoDB sorts strings alphabetically (`High < Low < Medium`), which does not reflect task priority order. `taskController.js` uses explicit priority weights (`Low: 1`, `Medium: 2`, `High: 3`) and always places tasks without a `dueDate` at the end of due-date sorts.
- **Overall Stats Computed Independently of Active Filters:** `GET /api/tasks` returns dashboard statistics across all tasks belonging to the user so summary cards remain accurate even when filtering or searching the task list.
- **No Unnecessary Heavy Dependencies:** Uses native `fetch` on both frontend and backend (Node 25) and clean CSS variables instead of extra HTTP or styling frameworks, keeping the codebase easy to read and maintain.

