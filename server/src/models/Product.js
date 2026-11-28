import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]+$/ }, // used in URLs: /products/cot-001
  name: { type: String, required: true, trim: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  collections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Collection' }],
  popularity: { type: Number, default: 50, min: 0, max: 100 },
  addedAt: { type: Date, default: Date.now },
  shortDesc: { type: String, default: '', trim: true },
  description: { type: String, default: '', trim: true },
  composition: { type: String, default: '', trim: true },
  gsm: { type: Number, default: 0, min: 0 },
  width: { type: String, default: '', trim: true },
  weave: { type: String, default: '', trim: true },
  finish: { type: String, default: '', trim: true },
  moq: { type: String, default: '', trim: true },
  colours: [{ _id: false, name: { type: String, trim: true }, hex: { type: String, trim: true }, image: { type: Number, default: null } }], // image = gallery index shown when the swatch is clicked
  patterns: [{ type: String, trim: true }],
  applications: [{ type: String, trim: true }],
  specs: [{ _id: false, key: { type: String, trim: true }, value: { type: String, trim: true } }],
  images: [{ type: String }],   // first image = main thumbnail
  active: { type: Boolean, default: true }
}, { timestamps: true });

productSchema.index({ name: 'text', shortDesc: 'text', composition: 'text' });

export default mongoose.model('Product', productSchema);
