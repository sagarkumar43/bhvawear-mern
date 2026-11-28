import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { asset } from '../data/catalog';
import { useSite } from '../context/SiteContext';

export default function Categories() {
  useDocumentTitle('Fabric Categories | BHVA textiles');
  const { CATEGORIES, getCategory, getProductsByCategory, queryProducts } = useSite();
  const [params, setParams] = useSearchParams();
  const resultsRef = useRef(null);
  const scrollPending = useRef(!!getCategory(params.get('category'))); // scroll on first load if ?category= is valid

  const slug = getCategory(params.get('category')) ? params.get('category') : 'all';
  const cat = getCategory(slug);
  const list = slug === 'all' ? queryProducts() : getProductsByCategory(slug);

  const select = (next, scroll) => {
    scrollPending.current = scroll;
    setParams(next === 'all' ? {} : { category: next }, { replace: true });
  };

  useEffect(() => {
    if (!scrollPending.current) return;
    scrollPending.current = false;
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [slug]);

  return (
    <>
      <PageBanner image={asset('images/banners/banner-2.jpg')} crumb="Categories" title="Fabric Categories">
        Choose a fabric family to see every quality we offer in that category.
      </PageBanner>

      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">{CATEGORIES.length} Fabric Families</span>
            <h2>What are you sourcing today?</h2>
            <p>Tap a category to instantly view its fabrics below.</p>
            <div className="divider-gold" />
          </Reveal>
          <div className="row g-3 g-lg-4">
            {CATEGORIES.map(c => (
              <Reveal key={c.slug} className="col-sm-6 col-lg-4 col-xl-3">
                <CategoryCard category={c} selected={c.slug === slug} onSelect={s => select(s, true)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-ivory" ref={resultsRef}>
        <div className="container">
          <div className="section-head-row">
            <div className="section-head left">
              <span className="eyebrow">Category Products</span>
              <h2>{cat ? `${cat.name} Fabrics` : 'All Fabrics'}</h2>
              <p>{cat ? cat.description : 'Browse every fabric in our catalogue.'}</p>
            </div>
            <Link to={cat ? `/products?category=${slug}` : '/products'} className="btn btn-outline-dark">
              Open in catalogue <i className="bi bi-arrow-right" />
            </Link>
          </div>
          <div className="filter-scroller mb-4" role="group" aria-label="Filter by category">
            {[{ slug: 'all', name: 'All' }, ...CATEGORIES].map(c => (
              <button key={c.slug} type="button" className={`filter-chip${c.slug === slug ? ' active' : ''}`}
                      aria-pressed={c.slug === slug} onClick={() => select(c.slug, false)}>{c.name}</button>
            ))}
          </div>
          <div className="row g-3 g-lg-4">
            {list.map(p => (
              <Reveal key={p.id} className="col-sm-6 col-lg-4 col-xl-3"><ProductCard product={p} /></Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
