import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import { useEnquiry } from '../context/EnquiryContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { asset } from '../data/catalog';
import { useSite } from '../context/SiteContext';

/** Smooth in-page jump without changing the route */
const jumpTo = id => e => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  history.replaceState(history.state, '', `#${id}`);
};

function CollectionBlock({ collection: c, alt }) {
  const { openQuote } = useEnquiry();
  const { getCategoryName, getProductThumb, getProductsByCollection } = useSite();
  const items = getProductsByCollection(c.slug);
  const [hero, ...rest] = items;

  return (
    <section className={`collection-block${alt ? ' alt' : ''}`} id={`col-${c.slug}`}>
      <div className="container">
        <Reveal className="collection-banner" style={{
          backgroundImage: `linear-gradient(100deg, rgba(17,24,39,.88) 0%, rgba(17,24,39,.55) 50%, rgba(17,24,39,.1) 100%), url('${c.image}')`
        }}>
          <div className="collection-banner-text">
            <span className="eyebrow text-gold">{c.tagline}</span>
            <h2>{c.name}</h2>
            <p>{c.description}</p>
            <div className="d-flex flex-wrap gap-2">
              <a href={`#col-${c.slug}-grid`} onClick={jumpTo(`col-${c.slug}-grid`)} className="btn btn-gold">Explore {items.length} Fabrics</a>
              <Link to={`/enquiry?collection=${c.slug}`} className="btn btn-outline-light">Enquire for this Collection</Link>
            </div>
          </div>
        </Reveal>

        <div className="row g-4 mt-1" id={`col-${c.slug}-grid`}>
          {hero && (
            <Reveal className="col-lg-6">
              <article className="spotlight-card">
                <Link to={`/products/${hero.id}`} className="spotlight-img"><img src={getProductThumb(hero)} alt={hero.name} loading="lazy" /></Link>
                <div className="spotlight-body">
                  <span className="badge-cat">{getCategoryName(hero.category)}</span>
                  <h3><Link to={`/products/${hero.id}`}>{hero.name}</Link></h3>
                  <p>{hero.shortDesc}</p>
                  <div className="d-flex flex-wrap gap-2">
                    <Link to={`/products/${hero.id}`} className="btn btn-dark btn-sm">View Details</Link>
                    <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => openQuote(hero.id)}>Get a Quote</button>
                  </div>
                </div>
              </article>
            </Reveal>
          )}
          <div className="col-lg-6">
            <div className="row g-3">
              {rest.slice(0, 4).map(p => (
                <Reveal key={p.id} className="col-6">
                  <Link to={`/products/${p.id}`} className="mini-tile">
                    <img src={getProductThumb(p)} alt={p.name} loading="lazy" />
                    <div className="mini-tile-text"><small>{getCategoryName(p.category)}</small><strong>{p.name}</strong></div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {rest.length > 4 && (
          <div className="row g-4 mt-1">
            {rest.slice(4).map(p => (
              <Reveal key={p.id} className="col-sm-6 col-lg-3"><ProductCard product={p} /></Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Collections() {
  useDocumentTitle('Our Collections | BHVA textiles');
  const { openCallback } = useEnquiry();
  const { COLLECTIONS, getProductsByCollection } = useSite();

  return (
    <>
      <PageBanner image={COLLECTIONS[0]?.image || asset('images/banners/banner-1.jpg')} crumb="Collections" title="Our Collections">
        Curated edits of premium weaves, trending prints, new arrivals and always-in-stock essentials.
      </PageBanner>

      <div className="collection-nav-wrap">
        <div className="container">
          <nav className="collection-nav" aria-label="Collections">
            {COLLECTIONS.map(c => (
              <a key={c.slug} className="collection-pill" href={`#col-${c.slug}`} onClick={jumpTo(`col-${c.slug}`)}>
                {c.name}<span>{getProductsByCollection(c.slug).length}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div>
        {COLLECTIONS.map((c, i) => <CollectionBlock key={c.slug} collection={c} alt={i % 2 === 1} />)}
      </div>

      <section className="section">
        <div className="container">
          <Reveal className="cta-band">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="eyebrow text-gold">Collection Pricing</span>
                <h2>Want the full price list for a collection?</h2>
                <p className="mb-0">Get collection-wise pricing, shade cards and stock availability sent to your inbox.</p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <div className="d-flex flex-wrap gap-3 justify-content-lg-end">
                  <Link to="/enquiry" className="btn btn-gold btn-lg">Request Price List</Link>
                  <button type="button" className="btn btn-outline-light btn-lg" onClick={() => openCallback()}>Call Me Back</button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
