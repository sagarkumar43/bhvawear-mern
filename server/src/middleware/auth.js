import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import Admin from '../models/Admin.js';
import { HttpError } from '../utils/http.js';

export const signToken = admin =>
  jwt.sign({ sub: admin._id.toString(), email: admin.email }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

/** Protect admin routes: requires "Authorization: Bearer <token>" */
export async function requireAdmin(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new HttpError(401, 'Please log in.');
    let payload;
    try { payload = jwt.verify(token, config.jwtSecret); } catch { throw new HttpError(401, 'Session expired. Please log in again.'); }
    const admin = await Admin.findById(payload.sub).select('-passwordHash');
    if (!admin) throw new HttpError(401, 'Account not found.');
    req.admin = admin;
    next();
  } catch (e) { next(e); }
}
