import { useEffect, useMemo, useState } from 'react';
import {
  COLUMNS,
  PRIORITIES,
  SEED_TASKS,
  createTask,
  moveTask,
  updateTask,
  deleteTask,
  filterTasks,
  boardStats,
} from './taskLogic.js';

const STORAGE_KEY = 'task-board-react:v1';
const emptyForm = { title: '', description: '', priority: 'medium', dueDate: '', column: 'todo' };

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_TASKS;
  } catch {
    return SEED_TASKS;
  }
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const visible = useMemo(
    () => filterTasks(tasks, { search, priority: priorityFilter }),
    [tasks, search, priorityFilter],
  );
  const stats = useMemo(() => boardStats(tasks), [tasks]);

  function submitForm(e) {
    e.preventDefault();
    try {
      if (editingId) {
        setTasks((prev) => updateTask(prev, editingId, form));
        setEditingId(null);
      } else {
        setTasks((prev) => [createTask(form), ...prev]);
      }
      setForm(emptyForm);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate,
      column: task.column,
    });
    setError('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  }

  function onDrop(e, columnId) {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) setTasks((prev) => moveTask(prev, taskId, columnId));
  }

  return (
    <main className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">React + Vite · Kanban</p>
          <h1>Task Board</h1>
          <p className="sub">
            Drag tasks between columns, search and filter by priority.
            Everything is saved in your browser with localStorage — no account, no backend.
          </p>
        </div>
        <div className="stats" aria-label="Board statistics">
          <div><strong>{stats.total}</strong><span>Total tasks</span></div>
          <div><strong>{stats.done}</strong><span>Done</span></div>
          <div><strong>{stats.percentDone}%</strong><span>Complete</span></div>
        </div>
      </header>

      <section className="toolbar">
        <input
          type="search"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search tasks"
        />
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="all">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)} priority</option>
          ))}
        </select>
        <button type="button" className="ghost" onClick={() => setTasks(SEED_TASKS)}>
          Reset demo tasks
        </button>
      </section>

      <form className="task-form" onSubmit={submitForm}>
        <h2>{editingId ? 'Edit task' : 'Add a task'}</h2>
        <input
          placeholder="Task title (required)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          placeholder="Description (optional)"
          rows="2"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="form-row">
          <label>
            Priority
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <label>
            Column
            <select value={form.column} onChange={(e) => setForm({ ...form, column: e.target.value })}>
              {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
          <label>
            Due date
            <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </label>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="form-actions">
          <button type="submit">{editingId ? 'Save changes' : 'Add task'}</button>
          {editingId && <button type="button" className="ghost" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      <section className="board">
        {COLUMNS.map((column) => {
          const columnTasks = visible.filter((t) => t.column === column.id);
          return (
            <div
              key={column.id}
              className={`column${dragOverColumn === column.id ? ' drag-over' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOverColumn(column.id); }}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(e) => onDrop(e, column.id)}
            >
              <h3>{column.title} <span className="count">{columnTasks.length}</span></h3>
              {columnTasks.length === 0 && <p className="empty">No tasks here. Drag one in.</p>}
              {columnTasks.map((task) => (
                <article
                  key={task.id}
                  className="card"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', task.id)}
                >
                  <div className="card-top">
                    <strong>{task.title}</strong>
                    <span className={`badge ${task.priority}`}>{task.priority}</span>
                  </div>
                  {task.description && <p>{task.description}</p>}
                  {task.dueDate && <p className="due">Due: {task.dueDate}</p>}
                  <div className="card-actions">
                    <button type="button" className="ghost small" onClick={() => startEdit(task)}>Edit</button>
                    <button
                      type="button"
                      className="ghost small danger"
                      onClick={() => setTasks((prev) => deleteTask(prev, task.id))}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          );
        })}
      </section>

      <footer>
        Built with React and Vite. Board logic lives in <code>src/taskLogic.js</code> and is covered by Node tests.
      </footer>
    </main>
  );
}
