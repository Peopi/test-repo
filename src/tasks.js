import { randomUUID } from 'node:crypto';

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

  search(query, { ownerId } = {}) {
    const pattern = new RegExp(query, 'i');
    return Array.from(this.tasks.values())
      .filter(t => (ownerId ? t.ownerId === ownerId : true))
      .filter(t => pattern.test(t.title))
      .map(t => ({ ...t }));
  }

  remove(id) {
    return this.tasks.delete(id);
  }
}
