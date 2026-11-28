import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { useEnquiry } from '../context/EnquiryContext';

/** Product card used in grids and carousels */
export default function ProductCard({ product: p }) {
  const { openQuote } = useEnquiry();
  const { getCategory, getProductThumb } = useSite();
  const cat = getCategory(p.category) || { slug: p.category, name: p.category };
  const url = `/products/${p.id}`;
  return (
    <article className="product-card">
      <Link to={url} className="product-img" aria-label={p.name}>
        <img src={getProductThumb(p)} alt={p.name} loading="lazy" />
        {p.collections.includes('new') && <span className="ribbon">New</span>}
        <span className="product-quick"><i className="bi bi-eye" /> Quick view</span>
      </Link>
      <div className="product-body">
        <Link to={`/products?category=${cat.slug}`} className="badge-cat">{cat.name}</Link>
        <h3 className="product-title"><Link to={url}>{p.name}</Link></h3>
        <p className="product-desc">{p.shortDesc}</p>
        <div className="product-meta">
          <span><i className="bi bi-speedometer2" /> {p.gsm} GSM</span>
          <span className="swatches">
            {p.colours.map(c => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}
          </span>
        </div>
        <div className="product-actions">
          <Link to={url} className="btn btn-dark btn-sm flex-grow-1">View Details</Link>
          <button type="button" className="btn btn-outline-gold btn-sm" onClick={() => openQuote(p.id)}
                  aria-label={`Get a quote for ${p.name}`} title="Get a quote">
            <i className="bi bi-tag" />
          </button>
        </div>
      </div>
    </article>
  );
}
