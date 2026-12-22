// Pure task-board logic, kept separate from React so it can be unit-tested
// with plain Node (see tests/taskLogic.test.js).

export const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'inprogress', title: 'In Progress' },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
];

export const PRIORITIES = ['low', 'medium', 'high'];

export function createTask({ title, description = '', priority = 'medium', dueDate = '', column = 'todo' }) {
  const clean = String(title || '').trim();
  if (!clean) throw new Error('Task title is required');
  return {
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: clean,
    description: String(description || '').trim(),
    priority: PRIORITIES.includes(priority) ? priority : 'medium',
    dueDate: dueDate || '',
    column: COLUMNS.some((c) => c.id === column) ? column : 'todo',
    createdAt: new Date().toISOString(),
  };
}

export function moveTask(tasks, taskId, targetColumn) {
  if (!COLUMNS.some((c) => c.id === targetColumn)) return tasks;
  return tasks.map((t) => (t.id === taskId ? { ...t, column: targetColumn } : t));
}

export function updateTask(tasks, taskId, changes) {
  return tasks.map((t) => {
    if (t.id !== taskId) return t;
    const next = { ...t, ...changes };
    next.title = String(next.title || '').trim() || t.title;
    if (!PRIORITIES.includes(next.priority)) next.priority = t.priority;
    if (!COLUMNS.some((c) => c.id === next.column)) next.column = t.column;
    return next;
  });
}

export function deleteTask(tasks, taskId) {
  return tasks.filter((t) => t.id !== taskId);
}

export function filterTasks(tasks, { search = '', priority = 'all' } = {}) {
  const q = search.trim().toLowerCase();
  return tasks.filter((t) => {
    if (priority !== 'all' && t.priority !== priority) return false;
    if (!q) return true;
    return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
  });
}

export function boardStats(tasks) {
  const byColumn = Object.fromEntries(COLUMNS.map((c) => [c.id, 0]));
  for (const t of tasks) if (t.column in byColumn) byColumn[t.column] += 1;
  const total = tasks.length;
  const done = byColumn.done;
  return { total, done, byColumn, percentDone: total ? Math.round((done / total) * 100) : 0 };
}

export const SEED_TASKS = [
  { id: 'seed-1', title: 'Design landing page hero', description: 'Headline, subtext and one clear call to action.', priority: 'high', dueDate: '', column: 'todo', createdAt: '2026-12-20T00:00:00.000Z' },
  { id: 'seed-2', title: 'Write project README', description: 'Features, how to run, and how it works.', priority: 'medium', dueDate: '', column: 'todo', createdAt: '2026-12-20T00:00:00.000Z' },
  { id: 'seed-3', title: 'Build task board drag and drop', description: 'HTML5 drag events between columns.', priority: 'high', dueDate: '', column: 'inprogress', createdAt: '2026-12-20T00:00:00.000Z' },
  { id: 'seed-4', title: 'Add localStorage persistence', description: 'Tasks should survive a page refresh.', priority: 'medium', dueDate: '', column: 'review', createdAt: '2026-12-20T00:00:00.000Z' },
  { id: 'seed-5', title: 'Set up Vite + React project', description: 'Dev server, build and preview scripts.', priority: 'low', dueDate: '', column: 'done', createdAt: '2026-12-20T00:00:00.000Z' },
];
