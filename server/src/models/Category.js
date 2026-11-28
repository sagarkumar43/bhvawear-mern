import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]+$/ },
  name: { type: String, required: true, trim: true },
  icon: { type: String, default: 'bi-grid', trim: true },        // Bootstrap Icons class, e.g. bi-flower1
  description: { type: String, default: '', trim: true },
  image: { type: String, default: '' },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Category', categorySchema);
