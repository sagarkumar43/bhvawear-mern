import mongoose from 'mongoose';

/* Single document (key: "site") holding company details and site-wide numbers */
const settingSchema = new mongoose.Schema({
  key: { type: String, default: 'site', unique: true },
  company: {
    name: { type: String, default: 'BHVA textiles' },
    tagline: { type: String, default: '' },
    phone: { type: String, default: '' },
    mobile: { type: String, default: '' },
    whatsapp: { type: String, default: '' },     // digits only with country code, e.g. 919800012345
    email: { type: String, default: '' },
    exportEmail: { type: String, default: '' },
    address: { type: String, default: '' },
    hours: { type: String, default: '' },
    closedNote: { type: String, default: 'Sunday: Closed' },
    gstin: { type: String, default: '' },
    mapQuery: { type: String, default: '' },
    footerAbout: { type: String, default: '' }
  },
  social: [{ _id: false, label: String, icon: String, url: String }],
  stats: {
    years: { type: Number, default: 22 },
    clients: { type: Number, default: 1200 },
    qualities: { type: Number, default: 500 },
    countries: { type: Number, default: 18 }
  },
  clients: [{ type: String }]   // names shown in the home page client strip
}, { timestamps: true });

export default mongoose.model('Setting', settingSchema);
