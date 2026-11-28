import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  port: Number(process.env.PORT) || 5000,
  env: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb+srv://sagarkumar12345648_db_user:mNCBbbk68GhYpH1C@cluster0.ulrwtw1.mongodb.net/',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@sutraweave.com').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
  adminName: process.env.ADMIN_NAME || 'Site Admin',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(s => s.trim()).filter(Boolean),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB) || 5,
  uploadsDir: path.resolve(__dirname, '../uploads'),
  clientDist: path.resolve(__dirname, '../../client/dist')
};

if (config.env === 'production' && config.jwtSecret === 'dev-only-secret-change-me') {
  console.warn('⚠️  JWT_SECRET is not set. Set a long random JWT_SECRET in server/.env before going live.');
}
