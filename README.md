# Study Planner

A single-page web application that helps students organise study tasks, keep track of
deadlines and manage their academic workload.

- **Front end:** React 19 single-page app built with Vite, React Router and Context
- **Back end:** Node.js / Express REST API with JWT authentication and an NeDB database
- **Starting point:** the module's starter code, extended and with its security bugs fixed

![Dashboard](docs/screenshots/dashboard.png)

---

## Quick start

**You need [Node.js](https://nodejs.org) version 20.19 or newer** (check with `node -v`).

From the project's top folder (the one containing this README):

```bash
npm install      # installs everything for both the server and the React app
npm run seed     # loads the demo users and tasks
npm run dev      # starts the API and the React app together
```

Then open **http://localhost:5173** in Chrome (or any modern browser).

| Username     | Password      | Used for                                          |
| ------------ | ------------- | ------------------------------------------------- |
| `testuser`   | `password123` | Main demo account with seven tasks                |
| `seconduser` | `password123` | Shows that each user can only see their own tasks |

Press **Ctrl + C** in the terminal to stop both servers.

> **Resetting the demo data:** stop the servers first (Ctrl + C), then run
> `npm run seed`, then `npm run dev` again. The server keeps the data in memory while it
> runs, so seeding while it is running doesn't fully reset it. Task deadlines are set
> relative to today, so the demo always shows overdue, due-soon and later tasks.

### Running the two parts separately

Use this if you prefer two terminals, or if the quick start doesn't suit your setup.

```bash
# Terminal 1 - API on http://localhost:3000
cd server
npm install
npm run seed
npm run dev

# Terminal 2 - React app on http://localhost:5173
cd study-planner-frontend
npm install
npm run dev
```

### Scripts

| Run from the top folder | What it does                                               |
| ----------------------- | ---------------------------------------------------------- |
| `npm install`           | Installs the dependencies for the server and the front end |
| `npm run dev`           | Starts the API (port 3000) and React app (port 5173)       |
| `npm run seed`          | Resets the database to the demo users and tasks            |
| `npm test`              | Runs all automated tests (server, then front end)          |
| `npm run lint`          | Checks the front-end code with ESLint                      |

### Configuration (optional)

The app runs without any configuration. To override the defaults, copy
`server/.env.example` to `server/.env` and change the values:

| Variable       | Default                 | Purpose                                              |
| -------------- | ----------------------- | ---------------------------------------------------- |
| `PORT`         | `3000`                  | API port                                             |
| `JWT_SECRET`   | a development-only value | Secret used to sign login tokens (**set this in production**) |
| `TOKEN_EXPIRY` | `2h`                    | How long a login lasts                               |

The front end calls `http://localhost:3000/api` by default. Set `VITE_API_URL` in
`study-planner-frontend/.env` to use a different API address.

---

## Features

### Required by the brief

| Requirement                                    | How it works                                                                                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Register and log in                            | Validated forms with clear error messages; new users are logged straight in; logout; sessions expire after 2 hours                    |
| Create tasks (title, module, description, deadline, priority) | One form for creating and editing, plus optional start date, status, estimated hours, hours spent, tags and notes                     |
| List view                                      | Responsive cards showing priority, status, deadline ("Due in 3 days"), tags and hours                                                |
| Calendar view                                  | Month grid starting on Monday, tasks coloured by priority; switches to an agenda list on phones                                     |
| Keyword search                                 | Searches title, description, module, notes and tags; matching words are highlighted                                                  |
| Filter by module, deadline and status          | Plus priority; deadline filter has overdue, today, next 7 days, this month and a custom date range; filters combine with each other and with search |
| Edit and delete tasks                          | Edit page with the form pre-filled; delete asks for confirmation first                                                               |
| Mark not started / underway / completed        | Status dropdown on every task card                                                                                                   |
| **No invalid dates**                           | Checked three times: the date picker blocks past dates, the form checks before saving, and the server checks again. Rejects impossible dates (e.g. 30 February), past deadlines, and a start date after the deadline |
| **Users only see their own data**              | Every database query on the server includes the logged-in user's id from the verified token, so other users' tasks can't be read, changed or deleted, even by guessing an id |

### Additional features

| Feature                 | Why it was added                                                                                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dashboard**           | Shows what needs attention at a glance: overdue tasks, tasks due in the next 7 days, tasks underway and percent completed. Each tile opens the task list already filtered |
| **Workload by week**    | The brief asks the app to help students "manage academic workload effectively". This chart shows the estimated hours still to do in each of the next six weeks and flags weeks over 10 hours, so students can start early |
| **Progress by module**  | Shows how far through each module's tasks the student is                                                                                                                                        |
| **Saved filters**       | Each user's search and filter choices are remembered between visits (localStorage)                                                                                                             |
| **Light / dark mode**   | Follows the operating system setting, or can be switched and remembered                                                                                                                         |
| **Accessibility**       | Keyboard navigation, skip link, screen-reader announcements for page changes and results, labelled form errors, WCAG AA colour contrast in both themes                                         |
| **Automated tests**     | 58 tests covering validation, filtering, dashboard calculations and the API's access control                                                                                                    |

---

## Screenshots

| Task list with search and filters                     | Form validation                                       |
| ----------------------------------------------------- | ----------------------------------------------------- |
| ![Search and filters](docs/screenshots/search-filter.png) | ![Form validation](docs/screenshots/form-validation.png) |

| Calendar                                    | Dark mode                                         |
| ------------------------------------------- | ------------------------------------------------- |
| ![Calendar](docs/screenshots/calendar.png) | ![Dark mode](docs/screenshots/dashboard-dark.png) |

| Mobile dashboard                                       | Mobile calendar (agenda)                               |
| ------------------------------------------------------ | ------------------------------------------------------ |
| ![Mobile dashboard](docs/screenshots/mobile-dashboard.png) | ![Mobile calendar](docs/screenshots/mobile-calendar.png) |

---

## How it's built

### Project structure

```
FEWD-CW1/
├── package.json              Scripts to install/run/test both parts together
├── server/                   Node/Express REST API
│   ├── app.js                Express setup: CORS, JSON, routes, error handling
│   ├── config.js             Port, JWT secret and expiry (from .env, with defaults)
│   ├── middleware/auth.js    Checks the JWT on protected routes
│   ├── routes/               users.js (register/login), tasks.js (CRUD + status)
│   ├── models/               Database queries - every task query includes the userId
│   ├── utils/validateTask.js Server-side validation (dates, fields, allowed values)
│   ├── db/                   NeDB database files and the seed script
│   └── tests/                Unit tests and API tests (node --test)
└── study-planner-frontend/   React single-page app (Vite)
    └── src/
        ├── App.jsx           All routes (public, protected, 404)
        ├── services/api.js   The only place that calls fetch() - adds the token, handles errors
        ├── context/          AuthProvider, TasksProvider, ToastProvider (shared state)
        ├── hooks/            useAuth, useTasks, useLocalStorage, useTheme, ...
        ├── pages/            One component per page (Dashboard, Tasks, Calendar, ...)
        ├── components/       Reusable UI: layout, tasks, filters, calendar, dashboard, common
        ├── utils/            Pure functions: dates, filtering, dashboard maths, validation
        └── index.css         Design tokens (spacing, colours, dark mode) and styles
```

### Key design decisions

- **Separation of concerns.** Pages arrange components; components display data they're
  given through props; `services/api.js` handles all communication with the server;
  `utils/` holds the logic as pure functions, which are easy to test.
- **Shared state with Context.** The dashboard, task list and calendar all use the same
  tasks, so they are fetched once in `TasksProvider` and shared, avoiding prop drilling.
  A change on one page (e.g. completing a task) shows on every page straight away.
  Filter state is local to the task list and is passed down to `FilterBar` as props
  (lifting state up).
- **Validation on both sides.** The form checks input instantly for a better experience;
  the server checks everything again, because requests can be sent without the UI.
- **Security fixes to the starter code** (OWASP Top 10):
  - *Broken access control:* update, delete and status changes only checked the task id,
    so any logged-in user could change anyone's tasks. All queries now also match the
    logged-in user's id.
  - The status route had no authentication at all.
  - New tasks were saved without an owner because the route used `req.userId` (never set).
  - A failed login stored `"undefined"` as the token and let the user into the app.
  - The JWT secret was hard-coded in two files; registration returned the password hash.
  - CORS allowed every origin; it now only allows the local React app.
- **Accessibility** (WCAG 2.1 AA): semantic HTML, labels linked to inputs, errors linked
  with `aria-describedby`, `aria-live` announcements, a skip link, visible focus, focus
  management in the delete dialog, `prefers-reduced-motion`, and contrast checked in both
  themes. An axe-core audit of every page reports no violations.

### API

All task routes need an `Authorization: Bearer <token>` header.

| Method | Route                     | Purpose                                     |
| ------ | ------------------------- | ------------------------------------------- |
| POST   | `/api/users/register`     | Create an account                           |
| POST   | `/api/users/login`        | Log in, returns a JWT                       |
| GET    | `/api/tasks`              | The logged-in user's tasks (optional `?module=&status=&priority=`) |
| GET    | `/api/tasks/:id`          | One task (404 if it isn't the user's)       |
| POST   | `/api/tasks`              | Create a task (400 with field errors if invalid) |
| PUT    | `/api/tasks/:id`          | Update a task                               |
| PATCH  | `/api/tasks/:id/status`   | Change only the status                      |
| DELETE | `/api/tasks/:id`          | Delete a task                               |

---

## Testing

```bash
npm test
```

- **Server (18 tests, Node's built-in test runner):** validation rules, plus API tests that
  start the real server with an in-memory database and check login, invalid dates, and
  that one user cannot read, edit or delete another user's task.
- **Front end (40 tests, Vitest):** date handling, form validation, every filter and sort,
  and the dashboard and calendar calculations.

See [TESTING.md](TESTING.md) for the manual test checklist, including edge cases.

---

## Known limitations

- NeDB stores data in local files, which suits a single-server coursework app but not a
  large multi-user deployment, where a database server would be used instead.
- The login token is kept in localStorage (as taught in Lab 7). An httpOnly cookie
  would be safer against cross-site scripting, but would need CSRF protection.
- Tasks don't update live between two open browser windows; the page needs reopening.
