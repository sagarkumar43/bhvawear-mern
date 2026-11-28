import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Admin from '../../models/Admin.js';
import Product from '../../models/Product.js';
import Category from '../../models/Category.js';
import Collection from '../../models/Collection.js';
import Submission from '../../models/Submission.js';
import { requireAdmin, signToken } from '../../middleware/auth.js';
import { ah, HttpError } from '../../utils/http.js';
import { getSettings } from '../../utils/settings.js';
import { validate } from '../../utils/validation.js';
import productsRouter from './products.js';
import submissionsRouter from './submissions.js';
import { categoriesRouter, collectionsRouter, heroRouter, testimonialsRouter } from './resources.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { message: 'Too many login attempts. Please wait 15 minutes and try again.' }
});

/** POST /api/admin/login { email, password } -> { token, admin } */
router.post('/login', loginLimiter, ah(async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const password = String(req.body?.password || '');
  const admin = email && await Admin.findOne({ email });
  if (!admin || !(await admin.checkPassword(password))) throw new HttpError(401, 'Incorrect email or password.');
  admin.lastLoginAt = new Date();
  await admin.save();
  res.json({ token: signToken(admin), admin: { id: admin._id, name: admin.name, email: admin.email } });
}));

// Everything below needs a valid admin token
router.use(requireAdmin);

router.get('/me', (req, res) => res.json({ id: req.admin._id, name: req.admin.name, email: req.admin.email }));

/** PUT /api/admin/account { name?, email?, currentPassword, newPassword? } */
router.put('/account', ah(async (req, res) => {
  const admin = await Admin.findById(req.admin._id);
  const { name, email, currentPassword, newPassword } = req.body || {};
  if (!(await admin.checkPassword(String(currentPassword || '')))) {
    throw new HttpError(400, 'Current password is incorrect.', { currentPassword: 'Current password is incorrect.' });
  }
  if (email != null) {
    const errs = validate({ email }, { email: 'required email' });
    if (errs.email) throw new HttpError(400, errs.email, errs);
    admin.email = String(email).toLowerCase().trim();
  }
  if (name != null) admin.name = String(name).trim() || admin.name;
  if (newPassword) {
    if (String(newPassword).length < 8) throw new HttpError(400, 'New password must be at least 8 characters.', { newPassword: 'At least 8 characters.' });
    admin.passwordHash = await Admin.hash(String(newPassword));
  }
  await admin.save();
  res.json({ id: admin._id, name: admin.name, email: admin.email });
}));

/** GET /api/admin/stats — dashboard numbers */
router.get('/stats', ah(async (_req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const [products, activeProducts, categories, collections, byType, newCount, last30, recent, perDay] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ active: true }),
    Category.countDocuments(),
    Collection.countDocuments(),
    Submission.aggregate([{ $group: { _id: '$type', total: { $sum: 1 }, fresh: { $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] } } } }]),
    Submission.countDocuments({ status: 'new' }),
    Submission.countDocuments({ createdAt: { $gte: since } }),
    Submission.find().sort({ createdAt: -1 }).limit(8).lean(),
    Submission.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 14 * 24 * 3600 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } }, n: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ])
  ]);
  const topProducts = await Submission.aggregate([
    { $match: { productName: { $nin: ['', 'Multiple fabrics / Not sure yet'] } } },
    { $group: { _id: '$productName', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 5 }
  ]);
  res.json({
    products, activeProducts, categories, collections, newCount, last30,
    byType: Object.fromEntries(byType.map(t => [t._id, { total: t.total, new: t.fresh }])),
    recent, perDay, topProducts
  });
}));

/* ---------- Settings ---------- */
router.get('/settings', ah(async (_req, res) => res.json(await getSettings())));

router.put('/settings', ah(async (req, res) => {
  const s = await getSettings();
  const b = req.body || {};
  if (b.company && typeof b.company === 'object') {
    for (const [k, v] of Object.entries(b.company)) if (k in s.company.toObject()) s.company[k] = String(v ?? '').trim();
  }
  if (Array.isArray(b.social)) {
    s.social = b.social.map(x => ({ label: String(x.label || '').trim(), icon: String(x.icon || '').trim(), url: String(x.url || '').trim() }))
      .filter(x => x.label && x.url);
  }
  if (b.stats && typeof b.stats === 'object') {
    for (const k of ['years', 'clients', 'qualities', 'countries']) if (k in b.stats) s.stats[k] = Math.max(0, Number(b.stats[k]) || 0);
  }
  if (Array.isArray(b.clients)) s.clients = b.clients.map(x => String(x).trim()).filter(Boolean);
  await s.save();
  res.json(s);
}));

router.use('/products', productsRouter);
router.use('/categories', categoriesRouter);
router.use('/collections', collectionsRouter);
router.use('/hero-slides', heroRouter);
router.use('/testimonials', testimonialsRouter);
router.use('/submissions', submissionsRouter);

export default router;
