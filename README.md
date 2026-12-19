# TaskMate – Student Task Manager

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application built to help college students organize daily academic tasks, assignments, exams, and deadlines in one clean, responsive workspace.

---

## Problem Statement

College students regularly juggle assignments, lab submissions, projects, quizzes, and exam preparations across multiple courses. Using scattered notes or memory often leads to missed deadlines, unclear priorities, and stress. **TaskMate** provides a centralized, persistent task manager with real-time statistics, overdue alerts, and priority/status filtering so students always know what to focus on next.

---

## Core Features

### 1. Dashboard & Analytics
- Live KPI cards showing **Total Tasks**, **Completed**, **Pending**, and **Overdue** counts (each clickable to filter tasks immediately).
- Overall **completion progress bar** and percentage.
- **Tasks by Priority** breakdown (`High`, `Medium`, `Low`).
- **Progress by Title** breakdown grouping tasks by title stored in MongoDB.
- **Overdue Alerts** and **Upcoming Deadlines** quick lists with one-click completion and editing.
- Live **MongoDB connection status badge** in the sidebar.

### 2. Full Task Management (CRUD)
- Add new academic tasks with title, description, priority, and due date.
- View tasks across dedicated views: **Dashboard**, **All Tasks**, **Overdue**, and **Completed**.
- Edit existing task details (including status).
- Delete tasks safely via an accessible confirmation modal.
- Toggle tasks between **Pending** and **Completed** with a single click.

### 3. Search, Filtering & Sorting
- Search tasks by title (case-insensitive, debounced, regex-safe).
- Filter by **Priority** (`High`, `Medium`, `Low`).
- Filter by **Status** (`Pending`, `Completed`).
- Sort by Due Date (soonest/latest), Priority (High → Low), Recently Added, or Oldest Added.
- One-click **Reset filters** button.

### 4. Validation & Error Handling
- Client-side **and** server-side validation for required fields, empty/whitespace-only titles, max lengths, valid priorities/statuses, and valid calendar dates.
- Field-level inline validation messages plus clear server error banners.
- Centralized Express error middleware handling malformed JSON, invalid MongoDB ObjectIds, Mongoose validation errors, CORS rejections, and database outages.
- Clear toast notifications confirming create, update, toggle, and delete actions.

### 5. Responsive UI
- Persistent sidebar navigation on desktop, collapsible slide-over drawer on mobile/tablet.
- Clean academic Indigo & Slate theme with semantic badges for priority, status, and overdue warnings.

---

## Technologies Used

| Layer | Technology |
| --- | --- |
| **Database** | MongoDB Atlas + Mongoose (`users` & `tasks` collections) |
| **Backend** | Node.js, Express.js, bcryptjs, jsonwebtoken, Helmet, CORS, dotenv |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, Lucide React |
| **Testing** | Node.js built-in test runner (`node --test`) + Supertest |

---

## Project Architecture

```text
MERN STACK/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js                  # Entry point: env loading, DB connect, graceful shutdown
│       ├── app.js                     # Express setup: helmet, cors, routes, error handlers
│       ├── config/
│       │   └── db.js                  # Mongoose connection helper (Atlas URI, status helper)
│       ├── models/
│       │   └── Task.js                # Mongoose schema explicitly bound to "tasks" collection
│       ├── controllers/
│       │   └── taskController.js      # CRUD, filtering, sorting, and MongoDB aggregation stats
│       ├── routes/
│       │   └── taskRoutes.js          # REST endpoints mounted at /api/tasks
│       ├── middleware/
│       │   ├── validateTask.js        # Request body & ObjectId validation middleware
│       │   └── errorHandler.js        # 404 & global error-handling middleware
│       ├── utils/
│       │   └── dateUtils.js           # UTC date normalization, overdue logic, regex escaping
│       └── tests/
│           ├── unit.test.js           # Date/regex unit tests + API validation/error tests
│           └── api.test.js            # Live MongoDB CRUD integration tests
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js                 # Vite config with /api proxy to localhost:5000
    └── src/
        ├── main.jsx
        ├── index.css                  # Tailwind CSS v4 theme setup
        ├── App.jsx                    # Application state, routing between views, modals & toasts
        ├── services/
        │   └── taskApi.js             # Fetch API client with structured ApiError handling
        ├── utils/
        │   └── taskHelpers.js         # Date formatting, overdue labels, badge styling maps
        └── components/
            ├── Sidebar.jsx            # Responsive sidebar + live DB status badge
            ├── DashboardView.jsx      # Stats cards, priority/completion charts, quick task lists
            ├── StatsCards.jsx         # Total, Completed, Pending, Overdue KPI cards
            ├── TaskFilters.jsx        # Search, priority/status filters & sorting
            ├── TaskCard.jsx           # Individual task card with actions
            ├── TaskFormModal.jsx      # Add/Edit task modal with inline validation
            ├── ConfirmModal.jsx       # Delete confirmation modal
            ├── EmptyState.jsx         # Contextual empty state component
            └── Toast.jsx              # Auto-dismissing success/error notifications
```

---

## Prerequisites

- **Node.js** `v18+` (developed and verified on `v24.14.0`)
- **npm** `v9+`
- A **MongoDB Atlas** cluster (free M0 tier works great) and connection URI

---

## Installation & Environment Setup

### 1. Clone or Open the Repository

```bash
cd "MERN STACK"
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env`:

- **PowerShell (Windows):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```

Update `backend/.env` with your **own** MongoDB Atlas connection string:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/taskmate?retryWrites=true&w=majority&appName=TaskMate
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
```

> **Security Note:** Never commit `backend/.env` or expose database credentials in code or screenshots. The `.gitignore` file excludes all `.env` files automatically.

### 3. Configure the Frontend

```bash
cd ../frontend
npm install
```

Optionally copy `frontend/.env.example` to `frontend/.env` (the defaults work out of the box with Vite's dev proxy):

```env
VITE_API_URL=/api
```

---

## Running the Application

Open **two terminals** from the project root:

### Terminal 1 — Start Backend (`http://localhost:5000`)

```bash
cd backend
npm run dev
```

You should see:
```text
MongoDB connected successfully (database: "taskmate")
TaskMate backend running at http://localhost:5000
Health check available at http://localhost:5000/api/health
```

### Terminal 2 — Start Frontend (`http://localhost:5173`)

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

### Production Build Check

```bash
cd frontend
npm run build
npm run preview
```

---

## API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Success Code |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check API & MongoDB connection state | `200` (`503` if DB disconnected) |
| `POST` | `/api/auth/signup` | Register a new student account and receive JWT | `201` (`409` if email exists) |
| `POST` | `/api/auth/login` | Log in with email & password and receive JWT | `200` (`401` on invalid credentials) |
| `GET` | `/api/auth/me` | Get currently authenticated student profile *(Bearer token)* | `200` (`401` if unauthenticated) |
| `GET` | `/api/tasks/stats` | Aggregated counts, priority/title breakdown, and upcoming/overdue previews *(protected)* | `200` |
| `GET` | `/api/tasks` | List tasks belonging to the signed-in user *(protected)* | `200` |
| `GET` | `/api/tasks/:id` | Get a single task by MongoDB ObjectId *(protected)* | `200` |
| `POST` | `/api/tasks` | Create a new task for the signed-in user *(protected)* | `201` |
| `PUT` | `/api/tasks/:id` | Update an existing task owned by the signed-in user *(protected)* | `200` |
| `PATCH` | `/api/tasks/:id/status` | Set explicit status or toggle `Pending` / `Completed` *(protected)* | `200` |
| `DELETE` | `/api/tasks/:id` | Delete a task owned by the signed-in user *(protected)* | `200` |

### Query Parameters for `GET /api/tasks`

| Parameter | Values / Example | Description |
| --- | --- | --- |
| `search` | `DBMS` | Case-insensitive substring match on task `title` |
| `priority` | `High`, `Medium`, `Low` | Filter by priority level |
| `status` | `Pending`, `Completed` | Filter by task status |
| `overdue` | `true` | Returns only pending tasks due before today |
| `sort` | `dueDate_asc`, `dueDate_desc`, `priority_desc`, `newest`, `oldest` | Sort order |

### Sample Request Body (`POST /api/tasks`)

```json
{
  "title": "Complete DBMS Normalization Assignment",
  "description": "Solve exercises 1 to 10 covering 1NF, 2NF, 3NF, and BCNF.",
  "priority": "High",
  "dueDate": "2026-12-24",
  "status": "Pending"
}
```

### Sample Error Response (`400 Bad Request`)

```json
{
  "success": false,
  "message": "Validation failed. Please check the highlighted fields.",
  "errors": {
    "title": "Task title is required and cannot be empty.",
    "dueDate": "A valid due date (YYYY-MM-DD) is required."
  }
}
```

---

## Database Schema (`tasks` Collection)

| Field | Type | Constraints |
| --- | --- | --- |
| `title` | `String` | Required, trimmed, 1–120 characters |
| `description` | `String` | Optional, trimmed, max 1000 characters |
| `priority` | `String` | Enum: `High`, `Medium`, `Low` (default: `Medium`) |
| `dueDate` | `Date` | Required (normalized to midnight UTC for accurate overdue detection) |
| `status` | `String` | Enum: `Pending`, `Completed` (default: `Pending`) |
| `createdAt` | `Date` | Auto-managed by Mongoose timestamps |
| `updatedAt` | `Date` | Auto-managed by Mongoose timestamps |

*Note:* The API dynamically attaches a computed `isOverdue` boolean (`status === "Pending" && dueDate < startOfTodayUTC`) to every serialized task response.

---

## Screenshots

> Add your screenshots here after connecting MongoDB Atlas and running the app locally.

| View | Screenshot |
| --- | --- |
| Dashboard Overview | `docs/screenshots/dashboard.png` *(add screenshot)* |
| All Tasks (Search & Filters) | `docs/screenshots/all-tasks.png` *(add screenshot)* |
| Add / Edit Task Modal | `docs/screenshots/task-modal.png` *(add screenshot)* |
| Mobile Responsive View | `docs/screenshots/mobile-view.png` *(add screenshot)* |

---

## Testing

### Automated Backend Tests

```bash
cd backend
npm test
```

- **`unit.test.js`** runs immediately without a database connection and verifies date normalization, overdue calculation, regex escaping, health check degraded state, 404 handling, malformed JSON handling, invalid ObjectId handling, empty update rejection, invalid status/priority validation, and empty-title rejection.
- **`api.test.js`** automatically runs full live **MongoDB Atlas CRUD integration tests** whenever `MONGODB_URI` is configured in `backend/.env`. It cleans up its own uniquely tagged test documents in `after()`.

### Manual QA Checklist

- [ ] Add a task with all fields → appears in MongoDB `tasks` collection and Dashboard stats update.
- [ ] Submit empty title / missing date → inline validation errors block submission.
- [ ] Edit an existing task's title, priority, due date → updates persist after page refresh.
- [ ] Mark a task Completed and then Reopen as Pending → counts and progress bar update immediately.
- [ ] Delete a task via confirmation modal → removed from UI and MongoDB.
- [ ] Search by title, filter by priority, status, and sort → results match expected tasks.
- [ ] Stop backend server temporarily → frontend shows clear offline banner and DB status badge.

---

## Known Limitations

- Password reset via email ("Forgot password") and email verification are not included yet.
- Due dates are stored as calendar dates (date-only, without specific hours/minutes or push reminders).
- No file attachments or recurring task schedules yet.
- Tasks are currently queried without server-side pagination (sufficient for typical student task volumes; pagination can be added if the dataset grows large).

---

## Code0 in VS Code Development Log

> Fill this table honestly **after** completing 3–5 genuine development activities directly in VS Code using Code0.

| # | Activity | File(s) Involved | Prompt / Purpose | Outcome |
| --- | --- | --- | --- | --- |
| 1 | *TBD* | | | |
| 2 | *TBD* | | | |
| 3 | *TBD* | | | |
| 4 | *TBD (optional)* | | | |
| 5 | *TBD (optional)* | | | |
