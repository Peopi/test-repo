import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TaskStore } from '../src/tasks.js';
import { extractBearerToken, verifyApiToken } from '../src/auth.js';

describe('TaskStore', () => {
  it('creates and lists tasks by owner', () => {
    const store = new TaskStore();
    const task = store.create({ title: 'Connect CodeRabbit', priority: 'high', ownerId: 'user-1' });
    assert.equal(task.completed, false);
    assert.equal(store.list({ ownerId: 'user-1' }).length, 1);
    assert.equal(store.list({ ownerId: 'user-2' }).length, 0);
  });

  it('prevents modifying another user task', () => {
    const store = new TaskStore();
    const task = store.create({ title: 'Private task', ownerId: 'user-1' });
    assert.throws(() => store.toggleComplete(task.id, 'user-2'), /Forbidden/);
  });

  it('rejects empty titles', () => {
    const store = new TaskStore();
    assert.throws(() => store.create({ title: '   ', ownerId: 'user-1' }), /title/);
  });

  it('searches tasks by title substring', () => {
    const store = new TaskStore();
    store.create({ title: 'Review PR #1', ownerId: 'user-1' });
    store.create({ title: 'Deploy staging', ownerId: 'user-1' });
    const results = store.search('review', { ownerId: 'user-1' });
    assert.equal(results.length, 1);
    assert.equal(results[0].title, 'Review PR #1');
  });

  it('removes a task by id', () => {
    const store = new TaskStore();
    const task = store.create({ title: 'Temporary task', ownerId: 'user-1' });
    assert.equal(store.remove(task.id), true);
    assert.equal(store.list({ ownerId: 'user-1' }).length, 0);
  });
});

describe('Auth helpers', () => {
  it('extracts and verifies bearer tokens safely', () => {
    assert.equal(extractBearerToken('Bearer secret-123'), 'secret-123');
    assert.equal(verifyApiToken('secret-123', 'secret-123'), true);
    assert.equal(verifyApiToken('wrong', 'secret-123'), false);
  });
});
