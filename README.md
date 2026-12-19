# TaskMate – Student Task Manager

A full-stack MERN application designed to help college students organize academic tasks, assignments, projects, and deadlines in one place.

## Project Overview

TaskMate is a student productivity application that provides a centralized platform to create, manage, track, and organize academic tasks.

It helps students stay organized through task priorities, completion tracking, deadline monitoring, search, filtering, and sorting.

## Problem Statement

Students often manage multiple assignments, projects, examinations, and deadlines simultaneously. Using scattered notes or remembering every deadline can result in missed submissions and poor time management.

TaskMate solves this problem by providing a single platform where students can manage their academic activities efficiently.

## Key Features

### 1. User Authentication
- Student registration and login.
- Password hashing for secure storage.
- JWT-based authentication.
- Protected application routes.

### 2. Dashboard
- Total task statistics.
- Completed and pending task counts.
- Overdue task tracking.
- Overall completion progress.
- Priority-based task overview.

### 3. Task Management
- Create new tasks.
- View all academic tasks.
- Edit existing tasks.
- Delete tasks with confirmation.
- Mark tasks as completed.
- Reopen completed tasks.

### 4. Search and Filters
- Search tasks by title.
- Filter tasks by priority.
- Filter tasks by completion status.
- Sort tasks by due date and priority.
- Reset filters.

### 5. Validation and Error Handling
- Required field validation.
- Task title and date validation.
- Backend request validation.
- API error handling.
- User-friendly notifications.

### 6. Responsive Design
- Clean and user-friendly interface.
- Responsive navigation.
- Mobile and desktop support.

## Technologies Used

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Database |
| Express.js | Backend framework |
| React.js | Frontend development |
| Node.js | Server-side runtime |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Vite | Frontend development server |
| Tailwind CSS | UI styling |
| Lucide React | Icons |
| Supertest | API testing |

## Application Screenshots

### 1. Authentication – Sign In / Sign Up

![TaskMate Authentication](docs/screenshots/Auth.png)

### 2. Dashboard

![TaskMate Dashboard](docs/screenshots/Dashboard.png)

### 3. All Tasks

![TaskMate All Tasks](docs/screenshots/All%20Tasks.png)

## Project Architecture

```text
MERN STACK/
│
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/
│       │   └── db.js
│       ├── controllers/
│       │   ├── authController.js
│       │   └── taskController.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── errorHandler.js
│       │   ├── validateAuth.js
│       │   └── validateTask.js
│       ├── models/
│       │   ├── Task.js
│       │   └── User.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── taskRoutes.js
│       ├── tests/
│       │   ├── api.test.js
│       │   └── unit.test.js
│       ├── utils/
│       │   └── dateUtils.js
│       ├── app.js
│       └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   └── screenshots/
│       ├── Auth.png
│       ├── Dashboard.png
│       └── All Tasks.png
│
├── .gitignore
└── README.md
```

## Application Workflow

1. A student registers or logs in.
2. The frontend communicates with the backend through REST APIs.
3. The backend validates incoming requests.
4. MongoDB stores user and task information.
5. The dashboard displays task statistics.
6. Students can create, update, complete, search, filter, and delete tasks.

## Installation and Setup

### Prerequisites

- Node.js (v18 or later)
- npm
- MongoDB Atlas account
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/bbindu225/TaskMate-Student-Task-Manager.git
```

```bash
cd TaskMate-Student-Task-Manager
```

### Step 2: Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

Use the following configuration:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
```

Replace the MongoDB URI and JWT secret with your own values.

### Step 3: Start Backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Step 4: Setup Frontend

Open another terminal.

```bash
cd frontend
npm install
```

### Step 5: Start Frontend

```bash
npm run dev
```

Open your browser:

```text
http://localhost:5173
```

The TaskMate application is now ready to use.

## API Endpoints

Base URL: `http://localhost:5000/api`

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/signup | Register a student |
| POST | /auth/login | Login |
| GET | /auth/me | Get current user |

### Task Management APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /tasks | Get all tasks |
| GET | /tasks/stats | Get task statistics |
| GET | /tasks/:id | Get a specific task |
| POST | /tasks | Create a task |
| PUT | /tasks/:id | Update a task |
| PATCH | /tasks/:id/status | Update task status |
| DELETE | /tasks/:id | Delete a task |

Protected endpoints require a valid JWT authentication token.

## Testing

Backend tests can be executed using:

```bash
cd backend
npm test
```

Testing covers:

- Task validation.
- Date handling.
- API error responses.
- Invalid task IDs.
- Task CRUD operations.
- Database integration tests when MongoDB is configured.

## Security

- Passwords are hashed before storage.
- JWT authentication protects user-specific routes.
- Environment variables are used for sensitive configuration.
- `.env` files and `node_modules` are excluded through `.gitignore`.

**Important:** Never upload MongoDB credentials, JWT secrets, or other private environment variables to GitHub.

## Known Limitations

- Email verification and password reset are not currently implemented.
- Task reminders and recurring tasks are not included.
- File attachments are not supported.
- Server-side pagination can be added for larger datasets.

## AI Development Tool – CodeZero

CodeZero by Frigga Labs is the AI development extension specified in the technical assessment.

It is intended to assist with understanding the project, reviewing components, examining APIs, debugging, and improving code quality.

### CodeZero Development Activity Log

Record each activity after completing it in CodeZero and independently verifying the result.

| No. | Activity | Description | Verification |
|---|---|---|---|
| 1 | Project Structure Analysis | Analyze the frontend and backend architecture. | Review the folder structure and application flow. |
| 2 | API Review | Examine task management REST API implementation. | Check API requests and responses. |
| 3 | Validation Review | Review input validation and error handling. | Test valid and invalid inputs. |
| 4 | Database Integration Review | Examine MongoDB models and database operations. | Verify database operations. |
| 5 | Bug Analysis | Investigate an actual issue and review possible fixes. | Reproduce the issue and test the fix. |

### Independent Verification

CodeZero suggestions should be reviewed before implementation. Changes must be independently checked through code inspection, application testing, and API or database verification.

## Future Enhancements

- Email notifications for upcoming deadlines.
- Calendar-based task management.
- Recurring academic tasks.
- File attachments for assignments.
- Advanced analytics and productivity reports.

## GitHub Repository

**Project:** TaskMate – Student Task Manager

**Repository:** https://github.com/bbindu225/TaskMate-Student-Task-Manager

## Conclusion

TaskMate demonstrates a full-stack web application developed using the MERN stack. It provides students with an organized way to manage academic tasks, track deadlines, and monitor their productivity through a simple and responsive interface.

The project demonstrates frontend development, backend API development, database integration, authentication, validation, testing, and version control.

---

**Developed as part of the Software Developer Intern Technical Assessment – Frigga Cloud Labs.**