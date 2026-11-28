import Setting from '../models/Setting.js';

/** Returns the single site settings document, creating it with defaults if missing */
export async function getSettings() {
  let s = await Setting.findOne({ key: 'site' });
  if (!s) s = await Setting.create({ key: 'site' });
  return s;
}
