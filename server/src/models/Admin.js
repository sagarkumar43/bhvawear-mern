import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const adminSchema = new mongoose.Schema({
  name: { type: String, default: 'Admin', trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  lastLoginAt: Date
}, { timestamps: true });

adminSchema.methods.checkPassword = function (pw) { return bcrypt.compare(pw, this.passwordHash); };
adminSchema.statics.hash = pw => bcrypt.hash(pw, 12);

export default mongoose.model('Admin', adminSchema);
