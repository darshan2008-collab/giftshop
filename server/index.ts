import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import { uploadsDir } from './db.ts';
import { runSeed } from './seed.ts';
import { attachAuth } from './auth.ts';
import authRoutes from './routes/authRoutes.ts';
import catalogRoutes from './routes/catalogRoutes.ts';
import shopRoutes from './routes/shopRoutes.ts';
import adminRoutes from './routes/adminRoutes.ts';

runSeed();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '4mb' }));
app.use(attachAuth);

// Uploaded product & customer customization assets
app.use('/uploads', express.static(uploadsDir));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api', catalogRoutes);
app.use('/api', shopRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'DM CREATIONS' });
});

// Serve built frontend in production
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: err.message || 'An unexpected server error occurred.' });
  }
);

app.listen(PORT, () => {
  console.log(`DM CREATIONS API server listening on http://localhost:${PORT}`);
});
