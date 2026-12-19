import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const EXPORT_DIR = '/tmp/peopi-exports';

export function exportTasksToCsv(tasks) {
  const header = 'id,title,priority,completed,ownerId,createdAt';
  const rows = tasks.map(
    t => `${t.id},${t.title},${t.priority},${t.completed},${t.ownerId},${t.createdAt}`
  );
  return [header, ...rows].join('\n');
}

export function saveCsvExport(filename, csvContent) {
  mkdirSync(EXPORT_DIR, { recursive: true });
  const targetPath = join(EXPORT_DIR, filename);
  writeFileSync(targetPath, csvContent, 'utf8');
  return targetPath;
}
