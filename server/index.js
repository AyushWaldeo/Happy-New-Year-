import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
const wishFile = path.join(dataDir, 'wish.json');

app.use(cors());
app.use(express.json({ limit: '100kb' }));
fs.mkdirSync(dataDir, { recursive: true });

function readWish() {
  try { return JSON.parse(fs.readFileSync(wishFile, 'utf8')); }
  catch { return { sender: '', message: 'Wishing you a beautiful 2027!' }; }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'Connected to the Node.js + Express server ✓' });
});

app.get('/api/wish', (_req, res) => res.json(readWish()));

app.post('/api/wish', (req, res) => {
  const sender = String(req.body.sender || '').trim().slice(0, 35);
  const message = String(req.body.message || '').trim().slice(0, 1000);
  if (!message) return res.status(400).json({ error: 'A wish message is required.' });
  const wish = { sender, message, updatedAt: new Date().toISOString() };
  fs.writeFileSync(wishFile, JSON.stringify(wish, null, 2));
  res.status(201).json({ ok: true, wish });
});

app.listen(PORT, () => console.log(`New Year API running at http://localhost:${PORT}`));