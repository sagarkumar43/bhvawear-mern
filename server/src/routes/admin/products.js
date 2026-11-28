import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../../models/Product.js';
import Category from '../../models/Category.js';
import { ah, bodyData, escapeRegex, HttpError, slugify } from '../../utils/http.js';
import { imageUpload, publicPath, removeUploads } from '../../middleware/upload.js';
import { coerce } from './crud.js';

const { str, num, bool } = coerce;
const router = Router();
const upload = imageUpload('products').array('images', 12);

const list = v => (Array.isArray(v) ? v : String(v || '').split(','))
  .map(s => String(s).trim()).filter(Boolean);
const isId = v => mongoose.isValidObjectId(v);

/** Typed, whitelisted product fields from the admin form */
function pick(d) {
  const out = {};
  const map = {
    name: str, shortDesc: str, description: str, composition: str, width: str, weave: str, finish: str, moq: str,
    gsm: v => num(v), popularity: v => Math.min(100, Math.max(0, num(v, 50))), active: bool
  };
  for (const [k, fn] of Object.entries(map)) if (k in d) out[k] = fn(d[k]);
  if ('code' in d) out.code = slugify(d.code);
  if ('addedAt' in d) out.addedAt = d.addedAt ? new Date(d.addedAt) : new Date();
  if ('category' in d) out.category = isId(d.category) ? d.category : null;
  if ('collections' in d) out.collections = list(d.collections).filter(isId);
  if ('patterns' in d) out.patterns = list(d.patterns);
  if ('applications' in d) out.applications = list(d.applications);
  if ('colours' in d) {
    out.colours = (Array.isArray(d.colours) ? d.colours : [])
      .map(c => ({
        name: str(c.name),
        hex: /^#[0-9a-f]{3,8}$/i.test(str(c.hex)) ? str(c.hex) : '#cccccc',
        image: c.image === '' || c.image == null ? null : num(c.image, null)
      }))
      .filter(c => c.name);
  }
  if ('specs' in d) {
    out.specs = (Array.isArray(d.specs) ? d.specs : []).map(s => ({ key: str(s.key), value: str(s.value) })).filter(s => s.key);
  }
  return out;
}

/** GET /api/admin/products?q=&category= */
router.get('/', ah(async (req, res) => {
  const filter = {};
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ name: rx }, { code: rx }, { composition: rx }];
  }
  if (isId(req.query.category)) filter.category = req.query.category;
  const items = await Product.find(filter).sort({ updatedAt: -1 }).populate('category', 'name slug').lean();
  res.json(items);
}));

router.get('/:id', ah(async (req, res) => {
  const p = await Product.findById(req.params.id).lean();
  if (!p) throw new HttpError(404, 'Product not found.');
  res.json(p);
}));

async function assertCategory(id) {
  if (!id || !(await Category.exists({ _id: id }))) {
    throw new HttpError(400, 'Please choose a category.', { category: 'Please choose a category.' });
  }
}

/**
 * Final image list. data.imageOrder (optional) is an array of existing paths and
 * "new:<n>" tokens (n = index of the uploaded file), so admins can mix and reorder.
 */
function resolveImages(raw, files, existing) {
  const uploaded = (files || []).map(f => publicPath('products', f));
  if (Array.isArray(raw.imageOrder)) {
    const used = new Set();
    const out = [];
    for (const t of raw.imageOrder) {
      const m = /^new:(\d+)$/.exec(String(t));
      if (m && uploaded[+m[1]]) { out.push(uploaded[+m[1]]); used.add(+m[1]); }
      else if (existing.includes(t) && !out.includes(t)) out.push(t);
    }
    uploaded.forEach((u, i) => { if (!used.has(i)) out.push(u); });
    return out;
  }
  const kept = Array.isArray(raw.images) ? raw.images.filter(p => existing.includes(p)) : existing;
  return [...kept, ...uploaded];
}

/** POST multipart: data=<JSON>, images=<files> */
router.post('/', upload, ah(async (req, res) => {
  const raw = bodyData(req);
  const data = pick(raw);
  await assertCategory(data.category);
  data.images = resolveImages(raw, req.files, []);
  const doc = await Product.create(data);
  res.status(201).json(doc);
}));

/**
 * PUT multipart: data=<JSON incl. images: [kept existing paths in order]>, images=<new files>
 * New uploads are appended after the kept images. Removed images are deleted from disk.
 */
router.put('/:id', upload, ah(async (req, res) => {
  const doc = await Product.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Product not found.');
  const raw = bodyData(req);
  const data = pick(raw);
  if ('category' in data) await assertCategory(data.category);

  const before = [...doc.images];
  if (Array.isArray(raw.images) || Array.isArray(raw.imageOrder) || req.files?.length) {
    data.images = resolveImages(raw, req.files, before);
  }
  doc.set(data);
  await doc.save();
  removeUploads(before.filter(p => !doc.images.includes(p)));
  res.json(doc);
}));

router.delete('/:id', ah(async (req, res) => {
  const doc = await Product.findById(req.params.id);
  if (!doc) throw new HttpError(404, 'Product not found.');
  await doc.deleteOne();
  removeUploads(doc.images);
  res.json({ ok: true });
}));

export default router;
