import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * On navigation: jump to the top of the new page, or to #hash if present
 * (e.g. /collections#col-premium). Query-string-only changes (filters) don't scroll.
 */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return null;
}
