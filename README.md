# Task Board — React Kanban

A fully functional Kanban task board built with **React + Vite**. Drag tasks between
columns, add/edit/delete tasks, search, filter by priority, and keep everything saved
in the browser — no account and no backend needed.

This is a learning / build-in-public project by Haleema Sadia, part of a series of
small, working projects on this GitHub profile.

## Features

- Four columns: **To Do, In Progress, Review, Done**
- **Drag & drop** cards between columns (HTML5 drag events)
- **Add, edit and delete** tasks with title, description, priority, column and due date
- **Search** by title/description and **filter by priority** (low / medium / high)
- **localStorage persistence** — tasks survive a page refresh
- Board stats: total tasks, done count and completion percentage
- Demo tasks included, with a one-click reset

## Tech

- React 18, Vite 5
- Plain CSS (no UI framework)
- Board logic in `src/taskLogic.js`, unit-tested with Node's built-in test runner

## How to run

```bash
npm install
npm run dev      # local dev server
npm test         # run logic tests
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## How it works

- `src/App.jsx` holds the UI and React state. On first load it seeds demo tasks;
  after that, tasks are read from and written to `localStorage` on every change.
- `src/taskLogic.js` contains pure functions (`createTask`, `moveTask`,
  `updateTask`, `deleteTask`, `filterTasks`, `boardStats`) with no React imports,
  so the same logic can be tested directly in Node (`tests/taskLogic.test.js`).
- Dragging a card stores its task id in the drag event; dropping on a column calls
  `moveTask` and updates state, which automatically re-saves to localStorage.
- The `docs/` folder contains the production build, so the app can be served with
  GitHub Pages (Settings → Pages → Deploy from a branch → `main` / `docs`).

## Contact

Haleema Sadia — haleemaa.sadiaa.official@gmail.com
