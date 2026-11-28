import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]+$/ },
  name: { type: String, required: true, trim: true },
  tagline: { type: String, default: '', trim: true },
  description: { type: String, default: '', trim: true },
  image: { type: String, default: '' },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Collection', collectionSchema);
