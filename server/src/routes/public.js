import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { sendSubmissionMail } from '../utils/mailer.js';
import Category from '../models/Category.js';
import Collection from '../models/Collection.js';
import Product from '../models/Product.js';
import HeroSlide from '../models/HeroSlide.js';
import Testimonial from '../models/Testimonial.js';
import Submission from '../models/Submission.js';
import { getSettings } from '../utils/settings.js';
import { ah, HttpError } from '../utils/http.js';
import { validate } from '../utils/validation.js';
import {
  publicCategory, publicCollection, publicProduct, publicSettings, publicSlide, publicTestimonial
} from '../utils/serialize.js';

const router = Router();

/**
 * GET /api/site
 * Everything the public website needs in one request: settings, categories,
 * collections, products, hero slides and testimonials (active items only).
 */
router.get('/site', ah(async (_req, res) => {
  const [settings, cats, cols, prods, slides, testimonials] = await Promise.all([
    getSettings(),
    Category.find({ active: true }).sort({ order: 1, name: 1 }).lean(),
    Collection.find({ active: true }).sort({ order: 1, name: 1 }).lean(),
    Product.find({ active: true }).sort({ popularity: -1 }).lean(),
    HeroSlide.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean(),
    Testimonial.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean()
  ]);
  const catSlug = new Map(cats.map(c => [String(c._id), c.slug]));
  const colSlug = new Map(cols.map(c => [String(c._id), c.slug]));
  res.set('Cache-Control', 'no-cache');
  res.json({
    settings: publicSettings(settings),
    categories: cats.map(publicCategory),
    collections: cols.map(publicCollection),
    // products whose category is hidden are hidden too
    products: prods.filter(p => catSlug.has(String(p.category))).map(p => publicProduct(p, catSlug, colSlug)),
    heroSlides: slides.map(publicSlide),
    testimonials: testimonials.map(publicTestimonial)
  });
}));

/* ---------- Form submissions ---------- */

const RULES = {
  quote: { name: 'required name', company: 'required', email: 'required email', phone: 'required mobile', quantity: 'required quantity', productCode: 'required' },
  callback: { phone: 'required mobile', name: 'name' },
  enquiry: { name: 'required name', company: 'required', email: 'required email', phone: 'required mobile', productCode: 'required', quantity: 'required quantity' },
  contact: { name: 'required name', email: 'required email', phone: 'required mobile', subject: 'required', message: 'required minlen10' },
  newsletter: { email: 'required email' }
};
const PREFIX = { quote: 'Q', callback: 'CB', enquiry: 'EQ', contact: 'C', newsletter: 'NL' };
const FIELDS = ['name', 'company', 'email', 'phone', 'productCode', 'collectionSlug', 'quantity', 'unit', 'colour',
  'city', 'timeline', 'preferredTime', 'subject', 'message'];

function makeRef(prefix) {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `SW-${prefix}-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { message: 'Too many requests. Please try again in a few minutes.' }
});

/** POST /api/submissions  { type: 'quote' | 'callback' | 'enquiry' | 'contact' | 'newsletter', ...fields } */
router.post('/submissions', submitLimiter, ah(async (req, res) => {
  const body = req.body || {};
  const type = body.type;
  if (!RULES[type]) throw new HttpError(400, 'Unknown form type.');

  // Keep only known string fields, trimmed and length-limited
  const data = {};
  for (const f of FIELDS) if (body[f] != null) data[f] = String(body[f]).trim().slice(0, f === 'message' ? 3000 : 200);
  data.sample = body.sample === true || body.sample === 'yes';

  const errors = validate(data, RULES[type]);
  if (Object.keys(errors).length) throw new HttpError(400, 'Please correct the highlighted fields.', errors);

  if (data.productCode && data.productCode !== 'multiple') {
    const product = await Product.findOne({ code: data.productCode.toLowerCase() }).select('name code').lean();
    if (!product) throw new HttpError(400, 'Selected fabric was not found.', { productCode: 'Please select a fabric.' });
    data.productName = product.name;
  } else if (data.productCode === 'multiple') {
    data.productName = 'Multiple fabrics / Not sure yet';
  }

  if (type === 'newsletter') {
    const existing = await Submission.findOne({ type, email: data.email.toLowerCase() });
    if (existing) return res.status(200).json({ ok: true, ref: existing.ref, already: true });
  }

  // Retry on the (very unlikely) duplicate reference number
  let doc;
  for (let i = 0; i < 3 && !doc; i++) {
    try {
      doc = await Submission.create({ ...data, type, ref: makeRef(PREFIX[type]), ip: req.ip, userAgent: String(req.headers['user-agent'] || '').slice(0, 300) });
    } catch (e) { if (e?.code !== 11000 || i === 2) throw e; }
  }
  await sendSubmissionMail(doc);
  res.status(201).json({ ok: true, ref: doc.ref, productName: doc.productName });
}));

export default router;
