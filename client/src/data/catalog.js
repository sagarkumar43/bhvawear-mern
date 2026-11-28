/* =========================================================================
   catalog.js — helpers over the catalogue loaded from the API (/api/site).
   buildCatalog(data) returns the same helper names the pages used before
   (getProductById, queryProducts…), now backed by MongoDB data.
   ========================================================================= */
import { mediaUrl } from '../api/client';

/** Prefix a static asset in client/public with Vite's base URL */
export const asset = path => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export const PLACEHOLDER_IMG = asset('images/icons/placeholder.svg');

export const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'newest', label: 'Newest First' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'gsm-asc', label: 'GSM: Low to High' },
  { value: 'gsm-desc', label: 'GSM: High to Low' }
];

const SORTERS = {
  popular: (a, b) => b.popularity - a.popularity,
  newest: (a, b) => new Date(b.added) - new Date(a.added),
  'name-asc': (a, b) => a.name.localeCompare(b.name),
  'name-desc': (a, b) => b.name.localeCompare(a.name),
  'gsm-asc': (a, b) => a.gsm - b.gsm,
  'gsm-desc': (a, b) => b.gsm - a.gsm
};

/** Build helper functions from the /api/site payload */
export function buildCatalog(data) {
  const CATEGORIES = (data.categories || []).map(c => ({ ...c, image: mediaUrl(c.image) || PLACEHOLDER_IMG }));
  const COLLECTIONS = (data.collections || []).map(c => ({ ...c, image: mediaUrl(c.image) || PLACEHOLDER_IMG }));
  const PRODUCTS = (data.products || []).map(p => ({ ...p, images: (p.images || []).map(mediaUrl) }));

  const catMap = new Map(CATEGORIES.map(c => [c.slug, c]));
  const getCategory = slug => catMap.get(slug) || null;
  const getCategoryName = slug => getCategory(slug)?.name ?? slug;
  const getProductById = id => PRODUCTS.find(p => p.id === id) || null;
  const getCollection = slug => COLLECTIONS.find(c => c.slug === slug) || null;
  const getProductsByCategory = slug => PRODUCTS.filter(p => p.category === slug);
  const getProductsByCollection = slug => PRODUCTS.filter(p => p.collections.includes(slug));
  const getProductImages = p => (p.images.length ? p.images : [PLACEHOLDER_IMG]);
  const getProductThumb = p => p.images[0] || PLACEHOLDER_IMG;
  const getPopularProducts = (limit = 8) => [...PRODUCTS].sort(SORTERS.popular).slice(0, limit);
  const getNewestProducts = (limit = 8) => [...PRODUCTS].sort(SORTERS.newest).slice(0, limit);

  function getRelatedProducts(product, limit = 8) {
    const same = PRODUCTS.filter(p => p.id !== product.id && p.category === product.category);
    const other = PRODUCTS.filter(p => p.id !== product.id && p.category !== product.category &&
      p.collections.some(c => product.collections.includes(c)));
    return [...same, ...other].slice(0, limit);
  }

  function queryProducts({ category = 'all', search = '', sort = 'popular' } = {}) {
    const q = search.trim().toLowerCase();
    return PRODUCTS.filter(p => {
      const inCat = category === 'all' || p.category === category;
      const inSearch = !q || [p.name, p.shortDesc, p.composition, getCategoryName(p.category), ...p.applications]
        .join(' ').toLowerCase().includes(q);
      return inCat && inSearch;
    }).sort(SORTERS[sort] || SORTERS.popular);
  }

  return {
    CATEGORIES, COLLECTIONS, PRODUCTS,
    getCategory, getCategoryName, getProductById, getCollection, getProductsByCategory, getProductsByCollection,
    getProductImages, getProductThumb, getPopularProducts, getNewestProducts, getRelatedProducts, queryProducts
  };
}
