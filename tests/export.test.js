import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TaskStore } from '../src/tasks.js';
import { exportTasksToCsv } from '../src/export.js';

describe('Task export & metadata', () => {
  it('exports tasks to CSV format', () => {
    const store = new TaskStore();
    store.create({ title: 'Prepare release', priority: 'high', ownerId: 'user-1' });
    const csv = exportTasksToCsv(store.list({ ownerId: 'user-1' }));
    const lines = csv.split('\n');
    assert.equal(lines.length, 2);
    assert.equal(lines[0], 'id,title,priority,completed,ownerId,createdAt');
    assert.ok(lines[1].includes('Prepare release,high,false,user-1'));
  });

  it('merges custom metadata onto a task', () => {
    const store = new TaskStore();
    const task = store.create({ title: 'Audit logs', ownerId: 'user-1' });
    const updated = store.updateMetadata(task.id, 'user-1', { labels: ['ops'], source: { channel: 'api' } });
    assert.deepEqual(updated.meta.labels, ['ops']);
    assert.equal(updated.meta.source.channel, 'api');
  });
});
