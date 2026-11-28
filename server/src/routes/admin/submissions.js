import { Router } from 'express';
import Submission, { SUBMISSION_STATUSES, SUBMISSION_TYPES } from '../../models/Submission.js';
import { ah, escapeRegex, HttpError } from '../../utils/http.js';

const router = Router();

function buildFilter(q) {
  const filter = {};
  if (SUBMISSION_TYPES.includes(q.type)) filter.type = q.type;
  if (SUBMISSION_STATUSES.includes(q.status)) filter.status = q.status;
  if (q.q) {
    const rx = new RegExp(escapeRegex(q.q), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { company: rx }, { ref: rx }, { productName: rx }];
  }
  return filter;
}

/** GET /api/admin/submissions?type=&status=&q=&page=&limit= */
router.get('/', ah(async (req, res) => {
  const filter = buildFilter(req.query);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const page = Math.max(1, Number(req.query.page) || 1);
  const [items, total, counts] = await Promise.all([
    Submission.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Submission.countDocuments(filter),
    Submission.aggregate([{ $match: { status: 'new' } }, { $group: { _id: '$type', n: { $sum: 1 } } }])
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)), newByType: Object.fromEntries(counts.map(c => [c._id, c.n])) });
}));

/** GET /api/admin/submissions/export.csv?type=&status=&q= */
router.get('/export.csv', ah(async (req, res) => {
  const items = await Submission.find(buildFilter(req.query)).sort({ createdAt: -1 }).lean();
  const cols = ['ref', 'type', 'status', 'createdAt', 'name', 'company', 'email', 'phone', 'productCode', 'productName',
    'quantity', 'unit', 'colour', 'city', 'timeline', 'preferredTime', 'subject', 'sample', 'message', 'notes'];
  const esc = v => {
    let s = v instanceof Date ? v.toISOString() : String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = `'${s}`;               // avoid spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(','), ...items.map(r => cols.map(c => esc(r[c])).join(','))].join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="sutraweave-${req.query.type || 'all'}-submissions.csv"`);
  res.send('﻿' + csv);
}));

/** PATCH /api/admin/submissions/:id  { status?, notes? } */
router.patch('/:id', ah(async (req, res) => {
  const update = {};
  if (SUBMISSION_STATUSES.includes(req.body?.status)) update.status = req.body.status;
  if (typeof req.body?.notes === 'string') update.notes = req.body.notes.slice(0, 3000);
  const doc = await Submission.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!doc) throw new HttpError(404, 'Submission not found.');
  res.json(doc);
}));

router.delete('/:id', ah(async (req, res) => {
  const doc = await Submission.findByIdAndDelete(req.params.id);
  if (!doc) throw new HttpError(404, 'Submission not found.');
  res.json({ ok: true });
}));

export default router;
