import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCarouselSection from '../components/ProductCarousel';
import { useEnquiry } from '../context/EnquiryContext';
import useBootstrapModal from '../hooks/useBootstrapModal';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useSite } from '../context/SiteContext';

const TABS = [
  { id: 'desc', label: 'Description' },
  { id: 'specs', label: 'Specifications' },
  { id: 'uses', label: 'Applications' }
];

function NotFound() {
  useDocumentTitle('Fabric not found | BHVA textiles');
  return (
    <>
      <Breadcrumb />
      <section className="section-sm">
        <div className="container">
          <div className="empty-state">
            <i className="bi bi-exclamation-circle" />
            <h2 className="mt-3">Fabric not found</h2>
            <p className="text-muted">The fabric you&apos;re looking for may have been moved or the link is incorrect.</p>
            <Link to="/products" className="btn btn-dark btn-lg">Browse all fabrics</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Breadcrumb({ category, name }) {
  return (
    <div className="breadcrumb-bar">
      <div className="container">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item"><Link to="/products">Products</Link></li>
            {category && <li className="breadcrumb-item"><Link to={`/products?category=${category.slug}`}>{category.name}</Link></li>}
            {name && <li className="breadcrumb-item active" aria-current="page">{name}</li>}
          </ol>
        </nav>
      </div>
    </div>
  );
}

function Detail({ product }) {
  const { openQuote, openCallback } = useEnquiry();
  const { getCategory, getProductImages } = useSite();
  const cat = getCategory(product.category) || { slug: product.category, name: product.category };
  const images = getProductImages(product);
  // Each colour can point at a gallery image (set in the admin panel)
  const colourForImage = i => product.colours.find(c => c.image === i);
  const labels = images.map((_, i) => (colourForImage(i) && i > 0
    ? `${colourForImage(i).name} colourway`
    : i === 0 ? 'Main view' : i === 1 ? 'Weave close-up' : `View ${i + 1}`));

  const [imgIndex, setImgIndex] = useState(0);
  const [shownIndex, setShownIndex] = useState(0);
  const [fading, setFading] = useState(false);
  const [colour, setColour] = useState(0);
  const [tab, setTab] = useState('desc');
  const fadeTimer = useRef();
  const [lightboxRef, showLightbox] = useBootstrapModal();

  useDocumentTitle(`${product.name} | BHVA textiles`);

  const showImage = i => {
    setImgIndex(i);
    setFading(true);
    clearTimeout(fadeTimer.current);
    fadeTimer.current = setTimeout(() => { setShownIndex(i); setFading(false); }, 150);
  };
  useEffect(() => () => clearTimeout(fadeTimer.current), []);

  const mainAlt = `${product.name} – ${labels[shownIndex]}`;

  return (
    <>
      <div className="row g-4 g-lg-5">
        <div className="col-lg-6">
          <div className="pd-gallery">
            <div className="pd-main-image">
              <img src={images[shownIndex]} alt={mainAlt} className={fading ? 'fading' : ''} />
              <span className="pd-badge">{cat.name}</span>
              <button type="button" className="pd-zoom-btn" onClick={showLightbox} aria-label="View full size"><i className="bi bi-arrows-fullscreen" /></button>
            </div>
            {images.length > 1 && <div className="pd-thumbs" role="tablist" aria-label="Product images">
              {images.map((src, i) => (
                <button key={src} type="button" className={`pd-thumb${i === imgIndex ? ' active' : ''}`} aria-label={labels[i]} onClick={() => showImage(i)}>
                  <img src={src} alt={labels[i]} loading="lazy" />
                </button>
              ))}
            </div>}
          </div>
        </div>
        <div className="col-lg-6">
          <div className="pd-info">
            <span className="eyebrow">{cat.name} Fabric · {product.id.toUpperCase()}</span>
            <h1 className="pd-title">{product.name}</h1>
            <p className="pd-lead">{product.shortDesc}</p>
            <div className="pd-quick">
              <div><span>GSM / Weight</span><strong>{product.gsm} GSM</strong></div>
              <div><span>Width</span><strong>{product.width}</strong></div>
              <div><span>MOQ</span><strong>{product.moq}</strong></div>
            </div>
            <div className="pd-block">
              <h6>Available Colours</h6>
              <div className="pd-colours">
                {product.colours.length === 0 && <span className="text-muted small">Available in custom shades.</span>}
                {product.colours.map((c, i) => (
                  <button key={c.name} type="button" className={`pd-colour${i === colour ? ' active' : ''}`} title={c.name}
                          onClick={() => {
                            setColour(i);
                            if (c.image != null && c.image < images.length) showImage(c.image);
                          }}>
                    <span className="swatch" style={{ background: c.hex }} /><span className="lbl">{c.name}</span>
                  </button>
                ))}
              </div>
              <small className="text-muted d-block mt-2"><i className="bi bi-info-circle" /> Custom shades available on request (lab-dip in 5–7 days).</small>
            </div>
            <div className="pd-block">
              <h6>Patterns &amp; Textures</h6>
              <div className="d-flex flex-wrap gap-2">{product.patterns.map(p => <span className="tag" key={p}>{p}</span>)}</div>
            </div>
            <div className="pd-cta">
              <button type="button" className="btn btn-gold btn-lg" onClick={() => openQuote(product.id)}>
                <i className="bi bi-tag" /> Get a Price / Quote
              </button>
              <button type="button" className="btn btn-outline-dark btn-lg" onClick={() => openCallback(product.id)}>
                <i className="bi bi-telephone" /> Request To Call Back
              </button>
            </div>
            <ul className="pd-assurance">
              <li><i className="bi bi-patch-check" /> Quality checked (4-point system)</li>
              <li><i className="bi bi-truck" /> Pan-India &amp; export dispatch</li>
              <li><i className="bi bi-scissors" /> Free swatch on request</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="pd-tabs mt-5">
        <ul className="nav nav-tabs" role="tablist">
          {TABS.map(t => (
            <li className="nav-item" role="presentation" key={t.id}>
              <button className={`nav-link${tab === t.id ? ' active' : ''}`} type="button" role="tab"
                      aria-selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>
            </li>
          ))}
        </ul>
        <div className="tab-content">
          {tab === 'desc' && (
            <div className="tab-pane fade show active" role="tabpanel">
              <p>{product.description}</p>
              <p className="mb-0"><strong>Material / Composition:</strong> {product.composition}</p>
            </div>
          )}
          {tab === 'specs' && (
            <div className="tab-pane fade show active" role="tabpanel">
              <div className="table-responsive">
                <table className="table spec-table mb-0">
                  <tbody>
                    <tr><th>Fabric Type</th><td>{cat.name}</td></tr>
                    <tr><th>Material / Composition</th><td>{product.composition}</td></tr>
                    <tr><th>GSM / Weight</th><td>{product.gsm} GSM</td></tr>
                    <tr><th>Width</th><td>{product.width}</td></tr>
                    <tr><th>Weave / Construction</th><td>{product.weave}</td></tr>
                    <tr><th>Finish</th><td>{product.finish}</td></tr>
                    {product.specs.map(s => <tr key={s.key}><th>{s.key}</th><td>{s.value}</td></tr>)}
                    <tr><th>Available Colours</th><td>{product.colours.map(c => c.name).join(', ')}</td></tr>
                    <tr><th>Patterns &amp; Textures</th><td>{product.patterns.join(', ')}</td></tr>
                    <tr><th>Minimum Order Quantity</th><td>{product.moq}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {tab === 'uses' && (
            <div className="tab-pane fade show active" role="tabpanel">
              <div className="row g-3">
                {product.applications.map(a => (
                  <div className="col-sm-6 col-md-3" key={a}><div className="use-card"><i className="bi bi-check2-circle" />{a}</div></div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image lightbox */}
      <div className="modal fade lightbox" tabIndex={-1} aria-label="Fabric image" aria-hidden="true" ref={lightboxRef}>
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close" />
            <img src={images[shownIndex]} alt={mainAlt} />
          </div>
        </div>
      </div>
    </>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const { getCategory, getProductById, getRelatedProducts } = useSite();
  const product = getProductById(id);
  if (!product) return <NotFound />;

  return (
    <>
      <Breadcrumb category={getCategory(product.category)} name={product.name} />
      <section className="section-sm">
        <div className="container">
          {/* key resets gallery/tab state when moving between fabrics */}
          <Detail key={product.id} product={product} />
        </div>
      </section>
      {getRelatedProducts(product).length > 0 && <ProductCarouselSection key={`rel-${product.id}`} className="section bg-ivory" animate={false}
        eyebrow="You may also like" title="Related Fabrics" products={getRelatedProducts(product)} />}
    </>
  );
}
