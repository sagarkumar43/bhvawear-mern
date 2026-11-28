import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { config } from '../config.js';
import { HttpError } from '../utils/http.js';

const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/avif': '.avif' };

/**
 * Multer instance that stores images in uploads/<folder>/.
 * Saved files are available as /uploads/<folder>/<filename>.
 */
export function imageUpload(folder) {
  const dir = path.join(config.uploadsDir, folder);
  fs.mkdirSync(dir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (_req, file, cb) => {
        const base = path.parse(file.originalname).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'image';
        cb(null, `${base}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ALLOWED[file.mimetype]}`);
      }
    }),
    limits: { fileSize: config.maxUploadMb * 1024 * 1024, files: 12 },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED[file.mimetype]) cb(null, true);
      else cb(new HttpError(400, `"${file.originalname}" is not a supported image (JPG, PNG, WEBP, GIF, AVIF).`));
    }
  });
}

export const publicPath = (folder, file) => `/uploads/${folder}/${file.filename}`;

/** Delete files we stored under /uploads (ignores anything else) */
export function removeUploads(paths = []) {
  for (const p of [].concat(paths)) {
    if (typeof p !== 'string' || !p.startsWith('/uploads/')) continue;
    const abs = path.join(config.uploadsDir, p.replace(/^\/uploads\//, ''));
    if (!abs.startsWith(config.uploadsDir)) continue;
    fs.promises.unlink(abs).catch(() => {});
  }
}

/** Remove files that multer already saved for a request that then failed */
export const cleanupRequestFiles = req => {
  const files = req.files ? (Array.isArray(req.files) ? req.files : Object.values(req.files).flat()) : [];
  if (req.file) files.push(req.file);
  files.forEach(f => fs.promises.unlink(f.path).catch(() => {}));
};
