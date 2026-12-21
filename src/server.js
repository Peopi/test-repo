import { createServer } from 'node:http';
import { TaskStore } from './tasks.js';
import { extractBearerToken, verifyApiToken } from './auth.js';

const PORT = Number(process.env.PORT || 3000);
const API_TOKEN = process.env.API_TOKEN || '';
const store = new TaskStore();

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16_384) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

export const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    return sendJson(res, 200, { ok: true, service: 'peopi-test-api' });
  }

  if (API_TOKEN) {
    const token = extractBearerToken(req.headers.authorization);
    if (!verifyApiToken(token, API_TOKEN)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
  }

  if (req.method === 'GET' && url.pathname === '/tasks') {
    const ownerId = url.searchParams.get('ownerId') || undefined;
    const query = url.searchParams.get('q');
    const page = Number(url.searchParams.get('page') || 1);
    const limit = Number(url.searchParams.get('limit') || 20);

    const items = query
      ? store.search(query, { ownerId })
      : store.list({ ownerId });

    const start = (page - 1) * limit;
    const paged = items.slice(start, start + limit);

    return sendJson(res, 200, {
      tasks: paged,
      total: items.length,
      page,
      limit
    });
  }

  if (req.method === 'POST' && url.pathname === '/tasks') {
    try {
      const body = await readJsonBody(req);
      const created = store.create(body);
      return sendJson(res, 201, { task: created });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  const toggleMatch = url.pathname.match(/^\/tasks\/([^/]+)\/toggle$/);
  if (req.method === 'PATCH' && toggleMatch) {
    try {
      const body = await readJsonBody(req);
      const updated = store.toggleComplete(toggleMatch[1], body.ownerId);
      return sendJson(res, 200, { task: updated });
    } catch (err) {
      const status = err.message === 'Forbidden: cannot modify another user task.' ? 403 : 400;
      return sendJson(res, status, { error: err.message });
    }
  }

  const deleteMatch = url.pathname.match(/^\/tasks\/([^/]+)$/);
  if (req.method === 'DELETE' && deleteMatch) {
    const deleted = store.remove(deleteMatch[1]);
    return sendJson(res, deleted ? 200 : 404, { deleted });
  }

  return sendJson(res, 404, { error: 'Not found' });
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`peopi-test-api listening on http://127.0.0.1:${PORT}`);
  });
}
