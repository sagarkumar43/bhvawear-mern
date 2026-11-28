import Category from '../../models/Category.js';
import Collection from '../../models/Collection.js';
import HeroSlide from '../../models/HeroSlide.js';
import Testimonial from '../../models/Testimonial.js';
import Product from '../../models/Product.js';
import { HttpError, slugify } from '../../utils/http.js';
import { coerce, crudRouter } from './crud.js';

const { str, num, bool } = coerce;

/** Only copy keys that were sent, so partial updates (e.g. toggling "active") work */
function only(data, spec) {
  const out = {};
  for (const [key, fn] of Object.entries(spec)) if (key in data) out[key] = fn(data[key]);
  return out;
}

export const categoriesRouter = crudRouter({
  Model: Category, label: 'Category', folder: 'categories',
  pick: (d, isCreate) => {
    const out = only(d, { name: str, icon: str, description: str, order: num, active: bool });
    if ('slug' in d || isCreate) out.slug = slugify(d.slug || d.name);
    return out;
  },
  beforeDelete: async doc => {
    const n = await Product.countDocuments({ category: doc._id });
    if (n) throw new HttpError(400, `Cannot delete "${doc.name}": ${n} product(s) still use this category. Move or delete them first.`);
  }
});

export const collectionsRouter = crudRouter({
  Model: Collection, label: 'Collection', folder: 'collections',
  pick: (d, isCreate) => {
    const out = only(d, { name: str, tagline: str, description: str, order: num, active: bool });
    if ('slug' in d || isCreate) out.slug = slugify(d.slug || d.name);
    return out;
  },
  beforeDelete: async doc => { await Product.updateMany({ collections: doc._id }, { $pull: { collections: doc._id } }); }
});

export const heroRouter = crudRouter({
  Model: HeroSlide, label: 'Slide', folder: 'banners',
  pick: d => only(d, {
    eyebrow: str, title: str, text: str, primaryLabel: str, primaryLink: str,
    secondaryLabel: str, secondaryLink: str, showSearch: bool, order: num, active: bool
  })
});

export const testimonialsRouter = crudRouter({
  Model: Testimonial, label: 'Testimonial',
  pick: d => only(d, { name: str, role: str, text: str, rating: v => Math.min(5, Math.max(1, num(v, 5))), order: num, active: bool })
});
