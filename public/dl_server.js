import express from 'express';
import Database from 'better-sqlite3';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5173;

// ── Admin password ────────────────────────────────────────────────────────────
// Change this to your own password before deploying!
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'carbonf1admin';

// ── Database ──────────────────────────────────────────────────────────────────
const db = new Database(path.join(__dirname, 'news.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id        TEXT PRIMARY KEY,
    title     TEXT NOT NULL,
    category  TEXT NOT NULL,
    author    TEXT NOT NULL,
    sourceUrl TEXT,
    imageUrl  TEXT,
    body      TEXT NOT NULL,
    createdAt TEXT NOT NULL
  )
`);

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Public API ────────────────────────────────────────────────────────────────
app.get('/api/posts', (_req, res) => {
  const posts = db.prepare('SELECT * FROM posts ORDER BY createdAt DESC').all();
  res.json(posts);
});

// ── Admin auth middleware ─────────────────────────────────────────────────────
function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (token !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// ── Admin API ─────────────────────────────────────────────────────────────────
app.post('/api/posts', requireAdmin, (req, res) => {
  const { id, title, category, author, sourceUrl, imageUrl, body, createdAt } = req.body;
  if (!id || !title || !body) return res.status(400).json({ error: 'Missing fields' });
  db.prepare(
    'INSERT OR REPLACE INTO posts (id,title,category,author,sourceUrl,imageUrl,body,createdAt) VALUES (?,?,?,?,?,?,?,?)'
  ).run(id, title, category, author, sourceUrl || '', imageUrl || '', body, createdAt);
  res.json({ ok: true });
});

app.put('/api/posts/:id', requireAdmin, (req, res) => {
  const { title, category, author, sourceUrl, imageUrl, body } = req.body;
  db.prepare(
    'UPDATE posts SET title=?,category=?,author=?,sourceUrl=?,imageUrl=?,body=? WHERE id=?'
  ).run(title, category, author, sourceUrl || '', imageUrl || '', body, req.params.id);
  res.json({ ok: true });
});

app.delete('/api/posts/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM posts WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

app.delete('/api/posts', requireAdmin, (_req, res) => {
  db.prepare('DELETE FROM posts').run();
  res.json({ ok: true });
});

// ── Fallback → serve index.html ───────────────────────────────────────────────
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CarbonSeriesF1 running on http://0.0.0.0:${PORT}`);
});
