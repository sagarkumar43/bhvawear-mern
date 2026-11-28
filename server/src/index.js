import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { connectDB } from './db.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin/index.js';
import { errorHandler, notFound } from './middleware/error.js';
import { ensureAdmin } from './seed/ensureAdmin.js';

const app = express();
app.set('trust proxy', 1);

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // let the Vite dev site load /uploads images
  contentSecurityPolicy: false                            // the site loads Google Fonts / Maps
}));
app.use(cors({
  origin: (origin, cb) => cb(null, !origin || config.clientUrls.includes(origin)),
  credentials: false
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Uploaded images
app.use('/uploads', express.static(config.uploadsDir, { maxAge: '7d', fallthrough: false }));

// API
app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', notFound);

// In production, serve the built React site (client/dist) from the same server
if (fs.existsSync(path.join(config.clientDist, 'index.html'))) {
  app.use(express.static(config.clientDist, { index: false, maxAge: '1h' }));
  app.get('*', (_req, res) => res.sendFile(path.join(config.clientDist, 'index.html')));
  console.log('🖥  Serving React build from client/dist');
}

app.use(errorHandler);

connectDB()
  .then(ensureAdmin)
  .then(() => app.listen(config.port, () => console.log(`🚀 API running on http://localhost:${config.port}`)))
  .catch(err => {
    console.error('❌ Could not start server:', err.message);
    process.exit(1);
  });
