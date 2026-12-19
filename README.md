# Peopi Test API

Lightweight, zero-dependency Node.js (ESM) task service created for evaluating **CodeRabbit** automated pull request reviews.

## Structure

- `src/tasks.js` — In-memory task store with validation and filtering
- `src/auth.js` — Bearer token verification helper
- `src/server.js` — Minimal HTTP JSON API (`GET /health`, `GET /tasks`, `POST /tasks`)
- `tests/tasks.test.js` — Built-in `node:test` unit suite

## Run Locally

```bash
npm test
npm start
```
