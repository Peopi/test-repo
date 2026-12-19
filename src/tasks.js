import { randomUUID } from 'node:crypto';

function mergeDeep(target, source) {
  for (const key of Object.keys(source)) {
    const value = source[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== 'object') {
        target[key] = {};
      }
      mergeDeep(target[key], value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

export class TaskStore {
  constructor() {
    this.tasks = new Map();
  }

  create({ title, priority = 'normal', ownerId }) {
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    if (!cleanTitle || cleanTitle.length > 140) {
      throw new Error('Task title must be between 1 and 140 characters.');
    }
    if (!['low', 'normal', 'high'].includes(priority)) {
      throw new Error('Invalid priority value.');
    }
    if (!ownerId || typeof ownerId !== 'string') {
      throw new Error('Valid ownerId is required.');
    }

    const task = {
      id: randomUUID(),
      title: cleanTitle,
      priority,
      ownerId,
      completed: false,
      createdAt: new Date().toISOString()
    };
    this.tasks.set(task.id, task);
    return { ...task };
  }

  list({ ownerId, completed } = {}) {
    return Array.from(this.tasks.values())
      .filter(t => (ownerId ? t.ownerId === ownerId : true))
      .filter(t => (typeof completed === 'boolean' ? t.completed === completed : true))
      .map(t => ({ ...t }));
  }

  toggleComplete(id, ownerId) {
    const task = this.tasks.get(id);
    if (!task) return null;
    if (task.ownerId !== ownerId) {
      throw new Error('Forbidden: cannot modify another user task.');
    }
    task.completed = !task.completed;
    return { ...task };
  }

  updateMetadata(id, ownerId, metadata) {
    const task = this.tasks.get(id);
    if (!task) return null;
    if (task.ownerId !== ownerId) {
      throw new Error('Forbidden: cannot modify another user task.');
    }
    if (!task.meta) {
      task.meta = {};
    }
    mergeDeep(task.meta, metadata || {});
    return { ...task, meta: { ...task.meta } };
  }
}
