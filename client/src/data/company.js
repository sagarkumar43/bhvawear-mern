/* Main navigation. Company details now come from the admin Settings (useSite().company). */
export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us' },
  { to: '/products', label: 'Products' },
  { to: '/categories', label: 'Categories' },
  { to: '/collections', label: 'Collections' },
  { to: '/contact', label: 'Contact Us' }
];

/** "+91 261 400 1234" -> "+912614001234" for tel: links */
export const telHref = phone => String(phone || '').replace(/[^\d+]/g, '');
