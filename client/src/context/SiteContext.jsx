import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { buildCatalog } from '../data/catalog';

const SiteContext = createContext(null);

/**
 * useSite() -> {
 *   company, social, stats, clients, heroSlides, testimonials,   // from admin Settings / content
 *   CATEGORIES, COLLECTIONS, PRODUCTS, getProductById, queryProducts, ...  // catalogue helpers
 *   reload()
 * }
 */
export const useSite = () => useContext(SiteContext);

function Loader() {
  return (
    <div className="site-loader" role="status">
      <div className="spinner-border text-secondary" /><span className="visually-hidden">Loading…</span>
    </div>
  );
}

function LoadError({ message, onRetry }) {
  return (
    <div className="site-loader">
      <div className="empty-state">
        <i className="bi bi-wifi-off" />
        <h2 className="h4 mt-3">We couldn&apos;t load the catalogue</h2>
        <p className="text-muted">{message}</p>
        <button type="button" className="btn btn-dark" onClick={onRetry}>Try again</button>
      </div>
    </div>
  );
}

export function SiteProvider({ children }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async signal => {
    setError(null);
    try { setData(await api('/api/site', { signal })); }
    catch (e) { if (e.name !== 'AbortError') setError(e.message); }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  const value = useMemo(() => {
    if (!data) return null;
    const s = data.settings || {};
    return {
      ...buildCatalog(data),
      company: s.company || {},
      social: s.social || [],
      stats: s.stats || {},
      clients: s.clients || [],
      heroSlides: (data.heroSlides || []),
      testimonials: data.testimonials || [],
      reload: () => load()
    };
  }, [data, load]);

  if (error && !data) return <LoadError message={error} onRetry={() => load()} />;
  if (!value) return <Loader />;
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
