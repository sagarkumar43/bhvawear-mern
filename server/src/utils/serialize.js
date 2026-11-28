/* Shape documents the way the React site expects them */

export const publicCategory = c => ({
  id: c._id, slug: c.slug, name: c.name, icon: c.icon, description: c.description, image: c.image, order: c.order
});

export const publicCollection = c => ({
  id: c._id, slug: c.slug, name: c.name, tagline: c.tagline, description: c.description, image: c.image, order: c.order
});

/** Product with category/collections as slugs (pass maps of _id -> slug) */
export const publicProduct = (p, catSlug, colSlug) => ({
  id: p.code,
  name: p.name,
  category: catSlug.get(String(p.category)) || '',
  collections: (p.collections || []).map(id => colSlug.get(String(id))).filter(Boolean),
  popularity: p.popularity,
  added: p.addedAt,
  shortDesc: p.shortDesc,
  description: p.description,
  composition: p.composition,
  gsm: p.gsm,
  width: p.width,
  weave: p.weave,
  finish: p.finish,
  moq: p.moq,
  colours: p.colours || [],
  patterns: p.patterns || [],
  applications: p.applications || [],
  specs: p.specs || [],
  images: p.images || []
});

export const publicSlide = s => ({
  id: s._id, eyebrow: s.eyebrow, title: s.title, text: s.text, image: s.image,
  primaryLabel: s.primaryLabel, primaryLink: s.primaryLink,
  secondaryLabel: s.secondaryLabel, secondaryLink: s.secondaryLink, showSearch: s.showSearch
});

export const publicTestimonial = t => ({ id: t._id, name: t.name, role: t.role, text: t.text, rating: t.rating });

export const publicSettings = s => ({
  company: s.company, social: s.social, stats: s.stats, clients: s.clients
});
