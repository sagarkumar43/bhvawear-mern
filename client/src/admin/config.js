/*
 * Secret admin URL. The panel only opens at http://localhost:5173/BHVA-Dashboard/
 * Any other path (/admin, /dashboard, /bhva-dashboard…) shows the normal 404 page.
 * Change it with VITE_ADMIN_PATH in client/.env (must start with "/").
 */
export const ADMIN_PATH = (import.meta.env.VITE_ADMIN_PATH || '/BHVA-Dashboard').replace(/\/+$/, '');

/** adminUrl('products/new') -> /BHVA-Dashboard/products/new */
export const adminUrl = (p = '') => `${ADMIN_PATH}/${p.replace(/^\/+/, '')}`;
