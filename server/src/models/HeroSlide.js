import mongoose from 'mongoose';

/* Home page hero slider. Wrap words in *asterisks* in the title to show them in gold italics. */
const heroSlideSchema = new mongoose.Schema({
  eyebrow: { type: String, default: '', trim: true },
  title: { type: String, required: true, trim: true },
  text: { type: String, default: '', trim: true },
  image: { type: String, default: '' },
  primaryLabel: { type: String, default: '', trim: true },
  primaryLink: { type: String, default: '', trim: true },
  secondaryLabel: { type: String, default: '', trim: true },
  secondaryLink: { type: String, default: '', trim: true },
  showSearch: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('HeroSlide', heroSlideSchema);
