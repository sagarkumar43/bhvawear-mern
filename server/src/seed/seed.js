/**
 * Seed the database with the original SutraWeave catalogue.
 *   npm run seed            -> only fills an EMPTY database (safe)
 *   npm run seed -- --force -> wipes catalogue/content and re-imports (submissions & admins are kept)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { config } from '../config.js';
import { connectDB } from '../db.js';
import Category from '../models/Category.js';
import Collection from '../models/Collection.js';
import Product from '../models/Product.js';
import HeroSlide from '../models/HeroSlide.js';
import Testimonial from '../models/Testimonial.js';
import Setting from '../models/Setting.js';
import { ensureAdmin } from './ensureAdmin.js';
import { CATEGORIES, COLLECTIONS, PRODUCTS, HERO_SLIDES, TESTIMONIALS, SETTINGS } from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(__dirname, 'images');
const force = process.argv.includes('--force');

/** Copy a seed image into uploads/<folder>/ and return its public path */
function copyImage(folder, file) {
  const from = path.join(SRC, folder, file);
  if (!fs.existsSync(from)) return '';
  const dir = path.join(config.uploadsDir, folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(from, path.join(dir, file));
  return `/uploads/${folder}/${file}`;
}

async function run() {
  await connectDB();
  await ensureAdmin();

  const hasData = await Product.estimatedDocumentCount();
  if (hasData && !force) {
    console.log('ℹ️  Database already has products — nothing to do. Use "npm run seed -- --force" to reset the catalogue.');
    return;
  }
  if (force) {
    await Promise.all([Category, Collection, Product, HeroSlide, Testimonial, Setting].map(M => M.deleteMany({})));
    console.log('🧹 Cleared catalogue & content collections');
  }

  const cats = await Category.insertMany(CATEGORIES.map((c, i) => ({
    slug: c.slug, name: c.name, icon: c.icon, description: c.description, order: i,
    image: copyImage('categories', path.basename(c.image))
  })));
  const cols = await Collection.insertMany(COLLECTIONS.map((c, i) => ({
    slug: c.slug, name: c.name, tagline: c.tagline, description: c.description, order: i,
    image: copyImage('collections', path.basename(c.image))
  })));
  const catId = new Map(cats.map(c => [c.slug, c._id]));
  const colId = new Map(cols.map(c => [c.slug, c._id]));

  // Colour swatches show these gallery images: colour 1 -> image 1, colour 2 -> image 3, colour 3 -> image 4
  const swatchImage = [0, 2, 3];
  await Product.insertMany(PRODUCTS.map(p => ({
    code: p.id, name: p.name, category: catId.get(p.category), collections: p.collections.map(s => colId.get(s)).filter(Boolean),
    popularity: p.popularity, addedAt: new Date(p.added), shortDesc: p.shortDesc, description: p.description,
    composition: p.composition, gsm: p.gsm, width: p.width, weave: p.weave, finish: p.finish, moq: p.moq,
    colours: p.colours.map((c, i) => ({ ...c, image: swatchImage[i] ?? null })),
    patterns: p.patterns, applications: p.applications,
    specs: Object.entries(p.specs).map(([key, value]) => ({ key, value })),
    images: [1, 2, 3, 4].map(n => copyImage('products', `${p.id}-${n}.jpg`)).filter(Boolean)
  })));

  await HeroSlide.insertMany(HERO_SLIDES.map((s, i) => ({ ...s, order: i, image: copyImage('banners', s.image) })));
  await Testimonial.insertMany(TESTIMONIALS.map((t, i) => ({ ...t, order: i })));
  await Setting.create(SETTINGS);

  console.log(`🌱 Seeded ${cats.length} categories, ${cols.length} collections, ${PRODUCTS.length} products, ${HERO_SLIDES.length} hero slides, ${TESTIMONIALS.length} testimonials`);
}

run()
  .catch(err => { console.error('❌ Seed failed:', err); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
