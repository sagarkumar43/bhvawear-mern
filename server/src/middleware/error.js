import multer from 'multer';
import mongoose from 'mongoose';
import { cleanupRequestFiles } from './upload.js';
import { config } from '../config.js';

export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  cleanupRequestFiles(req);
  let status = err.status || 500;
  let message = err.message || 'Something went wrong.';
  let details = err.details;

  if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? `Image is too large (max ${config.maxUploadMb} MB).` : err.message;
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    message = 'Please check the highlighted fields.';
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400; message = `Invalid ${err.path}.`;
  } else if (err?.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message = `That ${field} "${err.keyValue?.[field]}" is already in use.`;
    details = { [field]: message };
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ message, ...(details ? { errors: details } : {}) });
}
