/** Wrap async route handlers so thrown errors reach the error middleware */
export const ah = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}

/** Parse the "data" JSON field sent with multipart forms (or use the plain JSON body) */
export function bodyData(req) {
  if (typeof req.body?.data === 'string') {
    try { return JSON.parse(req.body.data); } catch { throw new HttpError(400, 'Invalid form data.'); }
  }
  return req.body || {};
}

export const slugify = s => String(s || '').toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const escapeRegex = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
