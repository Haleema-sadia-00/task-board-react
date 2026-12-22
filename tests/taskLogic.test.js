import test from 'node:test';
import assert from 'node:assert/strict';
import { createTask, moveTask, updateTask, deleteTask, filterTasks, boardStats, SEED_TASKS } from '../src/taskLogic.js';

test('createTask trims title and defaults safely', () => {
  const t = createTask({ title: '  Ship it  ', priority: 'urgent', column: 'nope' });
  assert.equal(t.title, 'Ship it');
  assert.equal(t.priority, 'medium');
  assert.equal(t.column, 'todo');
  assert.throws(() => createTask({ title: '   ' }), /required/);
});

test('move, update and delete tasks', () => {
  let tasks = moveTask(SEED_TASKS, 'seed-1', 'done');
  assert.equal(tasks.find((t) => t.id === 'seed-1').column, 'done');
  tasks = moveTask(tasks, 'seed-1', 'invalid');
  assert.equal(tasks.find((t) => t.id === 'seed-1').column, 'done');
  tasks = updateTask(tasks, 'seed-2', { title: 'New title', priority: 'high' });
  assert.equal(tasks.find((t) => t.id === 'seed-2').title, 'New title');
  tasks = deleteTask(tasks, 'seed-2');
  assert.equal(tasks.some((t) => t.id === 'seed-2'), false);
});

test('filter by search and priority', () => {
  assert.equal(filterTasks(SEED_TASKS, { search: 'readme' }).length, 1);
  assert.equal(filterTasks(SEED_TASKS, { priority: 'high' }).length, 2);
  assert.equal(filterTasks(SEED_TASKS, { search: 'drag', priority: 'low' }).length, 0);
});

test('board stats', () => {
  const s = boardStats(SEED_TASKS);
  assert.equal(s.total, 5);
  assert.equal(s.done, 1);
  assert.equal(s.percentDone, 20);
  assert.equal(boardStats([]).percentDone, 0);
});
