import { Router } from 'express';
import { ah, bodyData, HttpError } from '../../utils/http.js';
import { imageUpload, publicPath, removeUploads } from '../../middleware/upload.js';

const str = v => (v == null ? '' : String(v).trim());
const num = (v, d = 0) => (v === '' || v == null || Number.isNaN(Number(v)) ? d : Number(v));
const bool = v => v === true || v === 'true' || v === 1 || v === '1';
export const coerce = { str, num, bool };

/**
 * Generic admin CRUD router for simple documents with an optional single image.
 *  - pick(data, isCreate): returns the allowed, typed fields from the request body
 *  - folder: uploads sub-folder (enables the "image" file field)
 *  - beforeDelete(doc): throw HttpError to block a delete
 */
export function crudRouter({ Model, label, pick, folder, sort = { order: 1, createdAt: 1 }, beforeDelete }) {
  const router = Router();
  const upload = folder ? imageUpload(folder).single('image') : (_req, _res, next) => next();

  router.get('/', ah(async (_req, res) => {
    res.json(await Model.find().sort(sort).lean());
  }));

  router.get('/:id', ah(async (req, res) => {
    const doc = await Model.findById(req.params.id).lean();
    if (!doc) throw new HttpError(404, `${label} not found.`);
    res.json(doc);
  }));

  router.post('/', upload, ah(async (req, res) => {
    const data = pick(bodyData(req), true);
    if (folder && req.file) data.image = publicPath(folder, req.file);
    const doc = await Model.create(data);
    res.status(201).json(doc);
  }));

  router.put('/:id', upload, ah(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new HttpError(404, `${label} not found.`);
    const raw = bodyData(req);
    const data = pick(raw, false);
    const oldImage = doc.image;
    if (folder) {
      if (req.file) data.image = publicPath(folder, req.file);
      else if (bool(raw.removeImage)) data.image = '';
    }
    doc.set(data);
    await doc.save();
    if (folder && oldImage && oldImage !== doc.image) removeUploads(oldImage);
    res.json(doc);
  }));

  router.delete('/:id', ah(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new HttpError(404, `${label} not found.`);
    if (beforeDelete) await beforeDelete(doc);
    await doc.deleteOne();
    if (folder && doc.image) removeUploads(doc.image);
    res.json({ ok: true });
  }));

  return router;
}
