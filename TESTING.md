# Testing

## Automated tests

Run everything from the top folder:

```bash
npm test
```

| Where                       | Runner                         | What is covered                                                                                   |
| --------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------- |
| `server/tests/validateTask.test.js` | Node's built-in test runner | Real/impossible dates, required fields, past deadlines, start date after deadline, allowed values, ignored fields such as `userId` |
| `server/tests/api.test.js`  | Node's built-in test runner    | Starts the real API with an in-memory database: registration and login rules, 401 without a valid token, invalid dates rejected, **one user cannot read, edit, change the status of or delete another user's task** |
| `study-planner-frontend/src/utils/*.test.js` | Vitest           | Date helpers, task form validation, every search/filter/sort combination, dashboard and calendar calculations ("today" is fixed so results never change) |

Accessibility was checked with **axe-core** (WCAG 2.1 A/AA and best practice) on every page,
including form errors and the delete dialog, at desktop and mobile sizes in light and dark mode:
no violations. You can repeat this with **Lighthouse** in Chrome DevTools.

---

## Manual test checklist

Reset the data first (stop the servers, then `npm run seed`, then `npm run dev`).
Log in as `testuser` / `password123` unless a step says otherwise.

### Accounts and security

| # | Steps | Expected result |
|---|-------|-----------------|
| 1 | Open http://localhost:5173/tasks while logged out | Sent to the login page; after logging in you return to the task list |
| 2 | Click **Log in** with both fields empty | "Enter your username" and "Enter your password"; focus moves to the username field |
| 3 | Log in with a wrong password | "Incorrect username or password"; you stay on the login page |
| 4 | Register with a 2-letter username, a short password, or passwords that don't match | A clear message under each field |
| 5 | Register as `testuser` | "That username is already taken" |
| 6 | Register a new account | Logged straight in; the dashboard shows a welcome message |
| 7 | Log in as `seconduser` | Only its 2 tasks marked PRIVATE; none of testuser's tasks |
| 8 | Logged in as `seconduser`, open testuser's task edit address (copy it while logged in as testuser) | "Task not found": the server only ever sends a user their own tasks (the API tests also prove a direct request gets 404) |
| 9 | Click **Log out**, then press the browser's Back button | Back on the login page; protected pages can't be seen |
| 10 | In DevTools > Application > Local Storage, change `token` to any other text, then refresh | Logged out with "Your session has expired" |

### Creating and editing tasks

| # | Steps | Expected result |
|---|-------|-----------------|
| 11 | **New task**, click **Add task** with nothing filled in | Errors for title, module and deadline; focus moves to the title |
| 12 | Type a deadline in the past | "The deadline can't be in the past" |
| 13 | Set a start date after the deadline | "The start date must be on or before the deadline" |
| 14 | Enter -3 or 5000 estimated hours | "Enter a number of hours between 0 and 1000" |
| 15 | Fill in a valid task with tags `revision, Revision, test` | Saved with a confirmation message; tags shown once each, in lower case |
| 16 | Edit the overdue task (Database normalisation worksheet) and only change the notes | Saves: an existing overdue date may stay |
| 17 | Edit a task and move its deadline into the past | Refused |
| 18 | Change a task's status from its card | Card updates and a message confirms it; the dashboard and calendar match |
| 19 | Click **Delete**, then press **Escape** | Dialog closes, task kept, focus back on the Delete button |
| 20 | Click **Delete**, then **Delete task** | Task removed with a confirmation message |

### Search, filters and views

| # | Steps | Expected result |
|---|-------|-----------------|
| 21 | Search `react` | Matching tasks only, with "react" highlighted (including tags) |
| 22 | Search `zzzz` | "No tasks match your filters" with a **Clear filters** button |
| 23 | Module = Front-End Web Development, then Status = Not started | Filters combine; the count and chips update |
| 24 | Remove one chip with its × | Only that filter is removed |
| 25 | Deadline = Overdue / Due today / Next 7 days / Custom range | Correct tasks each time |
| 26 | Set some filters, refresh the page | Filters are still set (saved per user) |
| 27 | Sort by priority, title and recently updated | Order changes accordingly |
| 28 | Calendar: next/previous month and **Today** | Month changes; today is highlighted |
| 29 | Calendar: untick **Show completed** | Completed tasks are hidden |
| 30 | Calendar: hover a future day and click **+** | New task form with that deadline already filled in |
| 31 | Dashboard: click the **Overdue** tile | Task list opens filtered to overdue tasks |
| 32 | Give a task 12 estimated hours | Its week is flagged **Heavy** on the dashboard |

### Layout and accessibility

| # | Steps | Expected result |
|---|-------|-----------------|
| 33 | Make the window narrow (or use DevTools device mode) | Layout stacks; the calendar becomes an agenda list; nothing overflows |
| 34 | Click **Dark mode**, then refresh | Dark theme is remembered |
| 35 | Press **Tab** once on any page, then **Enter** | "Skip to main content" appears and jumps past the menu |
| 36 | Create a task using only the keyboard | Every field and button can be reached; Enter submits |
| 37 | Stop the API server and try to log in | "Can't reach the server. Check the API is running on port 3000." |
