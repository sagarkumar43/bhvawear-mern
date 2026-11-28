import mongoose from 'mongoose';

export const SUBMISSION_TYPES = ['quote', 'callback', 'enquiry', 'contact', 'newsletter'];
export const SUBMISSION_STATUSES = ['new', 'in-progress', 'closed'];

/* Every form on the site (quote modal, callback modal, enquiry page, contact page, newsletter) */
const submissionSchema = new mongoose.Schema({
  type: { type: String, enum: SUBMISSION_TYPES, required: true },
  ref: { type: String, required: true, unique: true },
  name: { type: String, default: '', trim: true },
  company: { type: String, default: '', trim: true },
  email: { type: String, default: '', trim: true, lowercase: true },
  phone: { type: String, default: '', trim: true },
  productCode: { type: String, default: '' },
  productName: { type: String, default: '' },
  collectionSlug: { type: String, default: '' },
  quantity: { type: String, default: '' },
  unit: { type: String, default: '' },
  colour: { type: String, default: '' },
  city: { type: String, default: '' },
  timeline: { type: String, default: '' },
  preferredTime: { type: String, default: '' },
  subject: { type: String, default: '' },
  message: { type: String, default: '', trim: true },
  sample: { type: Boolean, default: false },
  status: { type: String, enum: SUBMISSION_STATUSES, default: 'new' },
  notes: { type: String, default: '' },          // internal admin notes
  ip: { type: String, default: '' },
  userAgent: { type: String, default: '' }
}, { timestamps: true });

submissionSchema.index({ type: 1, status: 1, createdAt: -1 });

export default mongoose.model('Submission', submissionSchema);
