import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { asset, SORT_OPTIONS } from '../data/catalog';
import { useSite } from '../context/SiteContext';

const PAGE_SIZE = 8;

/** Product listing — filters live in the URL (?category=silk&q=bridal&sort=newest) so views can be shared */
export default function Products() {
  useDocumentTitle('Fabric Catalogue | BHVA textiles');
  const { CATEGORIES, PRODUCTS, getCategory, getCategoryName, getProductsByCategory, queryProducts } = useSite();
  const [params, setParams] = useSearchParams();

  const category = getCategory(params.get('category')) ? params.get('category') : 'all';
  const search = params.get('q') || '';
  const sort = SORT_OPTIONS.some(o => o.value === params.get('sort')) ? params.get('sort') : 'popular';

  const [shown, setShown] = useState(PAGE_SIZE);
  const [input, setInput] = useState(search);
  const lastPushed = useRef(search);

  // Keep the search box in sync when the URL changes from elsewhere (e.g. hero search, footer links)
  useEffect(() => {
    if (search !== lastPushed.current) { setInput(search); lastPushed.current = search; }
  }, [search]);

  // Reset "Load more" whenever the filters change
  useEffect(() => { setShown(PAGE_SIZE); }, [category, search, sort]);

  const update = next => {
    const merged = { category, q: search, sort, ...next };
    const p = new URLSearchParams();
    if (merged.category !== 'all') p.set('category', merged.category);
    if (merged.q) p.set('q', merged.q);
    if (merged.sort !== 'popular') p.set('sort', merged.sort);
    if ('q' in next) lastPushed.current = merged.q;
    setParams(p, { replace: true });
  };

  // Debounced live search
  useEffect(() => {
    if (input === search) return;
    const t = setTimeout(() => update({ q: input }), 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  const results = useMemo(() => queryProducts({ category, search, sort }), [queryProducts, category, search, sort]);
  const visible = results.slice(0, shown);

  const chips = [{ slug: 'all', name: 'All Fabrics' }, ...CATEGORIES];
  const reset = () => { setInput(''); lastPushed.current = ''; setParams(new URLSearchParams(), { replace: true }); };

  return (
    <>
      <PageBanner image={asset('images/banners/banner-3.jpg')} crumb="Products"
        title={category === 'all' ? 'All Fabrics' : `${getCategoryName(category)} Fabrics`}>
        Search, filter and compare our fabric qualities. Click any fabric for full specifications and pricing.
      </PageBanner>

      <section className="section-sm">
        <div className="container">
          <div className="toolbar mb-3">
            <div className="row g-2 align-items-center">
              <div className="col-md-7 col-lg-8">
                <form role="search" className="search-box" onSubmit={e => { e.preventDefault(); update({ q: input }); }}>
                  <i className="bi bi-search" />
                  <input type="search" className="form-control" value={input} onChange={e => setInput(e.target.value)}
                         placeholder="Search by name, composition or use (e.g. linen, kurtis, spandex)…" aria-label="Search fabrics" />
                </form>
              </div>
              <div className="col-md-5 col-lg-4">
                <div className="input-group">
                  <label className="input-group-text" htmlFor="productSort"><i className="bi bi-sort-down" />&nbsp;Sort</label>
                  <select className="form-select" id="productSort" value={sort} onChange={e => update({ sort: e.target.value })}>
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="filter-scroller mb-4" role="group" aria-label="Filter by category">
            {chips.map(c => (
              <button key={c.slug} type="button" className={`filter-chip${c.slug === category ? ' active' : ''}`}
                      aria-pressed={c.slug === category} onClick={() => update({ category: c.slug })}>
                {c.name} <span className="chip-count">{c.slug === 'all' ? PRODUCTS.length : getProductsByCategory(c.slug).length}</span>
              </button>
            ))}
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="result-count" aria-live="polite">
              {results.length
                ? `Showing ${visible.length} of ${results.length} fabric${results.length > 1 ? 's' : ''}`
                : 'No fabrics found'}
            </span>
            <Link to="/categories" className="small fw-semibold d-none d-sm-inline">Browse by category <i className="bi bi-arrow-right" /></Link>
          </div>

          <div className="row g-3 g-lg-4">
            {visible.map(p => (
              <Reveal key={p.id} className="col-sm-6 col-lg-4 col-xl-3"><ProductCard product={p} /></Reveal>
            ))}
          </div>

          {results.length === 0 && (
            <div className="empty-state">
              <i className="bi bi-search" />
              <h4 className="mt-3">No fabrics match your search</h4>
              <p className="text-muted">Try a different keyword or category — or tell us what you need and we&apos;ll source it.</p>
              <div className="d-flex justify-content-center flex-wrap gap-2">
                <button type="button" className="btn btn-outline-dark" onClick={reset}>Clear filters</button>
                <Link to="/enquiry" className="btn btn-gold">Send a requirement</Link>
              </div>
            </div>
          )}

          {results.length > shown && (
            <div className="text-center mt-5">
              <button type="button" className="btn btn-dark btn-lg" onClick={() => setShown(s => s + PAGE_SIZE)}>
                <i className="bi bi-plus-lg" /> Load More Fabrics
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="pb-5">
        <div className="container">
          <div className="cta-band">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <h2>Can&apos;t find the exact fabric?</h2>
                <p className="mb-0">We develop custom qualities, shades and prints. Share your specification or a swatch photo and we&apos;ll match it.</p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link to="/enquiry" className="btn btn-gold btn-lg">Send Requirement</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
