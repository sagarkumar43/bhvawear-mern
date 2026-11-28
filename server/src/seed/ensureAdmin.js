import Admin from '../models/Admin.js';
import { config } from '../config.js';

/** Create the first admin from .env if there is no admin yet */
export async function ensureAdmin() {
  if (await Admin.estimatedDocumentCount()) return;
  await Admin.create({ name: config.adminName, email: config.adminEmail, passwordHash: await Admin.hash(config.adminPassword) });
  console.log(`👤 Admin created: ${config.adminEmail} (change the password after first login)`);
}
