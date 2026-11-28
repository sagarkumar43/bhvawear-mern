import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Keyboard, Navigation, Pagination } from 'swiper/modules';
import Reveal from '../components/Reveal';
import CategoryCard from '../components/CategoryCard';
import ProductCarouselSection from '../components/ProductCarousel';
import { useEnquiry } from '../context/EnquiryContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { asset } from '../data/catalog';
import { mediaUrl } from '../api/client';
import { useSite } from '../context/SiteContext';

const FEATURES = [
  { icon: 'bi-patch-check', title: 'Assured Quality', text: 'Every roll passes a 4-point inspection with GSM, shrinkage and colour-fastness tests before dispatch.' },
  { icon: 'bi-grid-3x3-gap', title: 'Huge Variety', text: '500+ qualities across 10 fabric families, with custom shades, prints and finishes on request.' },
  { icon: 'bi-currency-rupee', title: 'Competitive Pricing', text: 'Mill-direct rates with transparent slab pricing for bulk and repeat orders — no middlemen.' },
  { icon: 'bi-lightning-charge', title: 'Fast Turnaround', text: 'Ready stock dispatched in 48 hours; lab-dips in 5–7 days and bulk production in 3–4 weeks.' }
];

function HeroSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  return (
    <form className="hero-search" role="search" onSubmit={e => {
      e.preventDefault();
      const term = q.trim();
      navigate(`/products${term ? `?q=${encodeURIComponent(term)}` : ''}`);
    }}>
      <input type="search" className="form-control" placeholder="Search fabrics, e.g. rayon, denim, 180 GSM…"
             aria-label="Search fabrics" value={q} onChange={e => setQ(e.target.value)} />
      <button className="btn btn-dark" type="submit"><i className="bi bi-search" /> Search</button>
    </form>
  );
}

/** "Fabrics woven for *timeless* luxury" -> words in *asterisks* become gold italics */
function Emphasis({ text }) {
  return String(text).split(/(\*[^*]+\*)/).map((part, i) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : part);
}

/** Internal links use the router, external ones open normally */
function SmartLink({ to, className, children }) {
  if (!to) return null;
  return /^https?:\/\//.test(to)
    ? <a href={to} className={className} target="_blank" rel="noopener noreferrer">{children}</a>
    : <Link to={to} className={className}>{children}</Link>;
}

function HeroSlide({ slide }) {
  return (
    <>
      <div className="hero-bg" style={{ backgroundImage: slide.image ? `url('${mediaUrl(slide.image)}')` : undefined }} />
      <div className="hero-overlay" />
      <div className="hero-content">
        <div className="container">
          <div className="hero-text">
            {slide.eyebrow && <span className="eyebrow">{slide.eyebrow}</span>}
            <h1><Emphasis text={slide.title} /></h1>
            {slide.text && <p>{slide.text}</p>}
            {slide.showSearch
              ? <HeroSearch />
              : (slide.primaryLabel || slide.secondaryLabel) && (
                <div className="d-flex flex-wrap gap-3">
                  {slide.primaryLabel && (
                    <SmartLink to={slide.primaryLink || '/products'} className="btn btn-gold btn-lg">
                      {slide.primaryLabel} <i className="bi bi-arrow-right" />
                    </SmartLink>
                  )}
                  {slide.secondaryLabel && (
                    <SmartLink to={slide.secondaryLink || '/enquiry'} className="btn btn-outline-light btn-lg">{slide.secondaryLabel}</SmartLink>
                  )}
                </div>
              )}
          </div>
        </div>
      </div>
    </>
  );
}

function Hero() {
  const { heroSlides } = useSite();
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const pagRef = useRef(null);
  const slides = heroSlides.length ? heroSlides : [{
    id: 'fallback', title: 'Premium fabrics, *direct from the mill*', text: 'Browse our complete catalogue of woven and knitted fabrics.',
    primaryLabel: 'Explore Fabrics', primaryLink: '/products', secondaryLabel: 'Get a Quote', secondaryLink: '/enquiry',
    image: asset('images/banners/banner-1.jpg')
  }];
  const multiple = slides.length > 1;

  return (
    <section className="hero" aria-label="Featured">
      {/* Controls come first in the DOM so their refs exist when Swiper initialises (positioned absolutely by CSS) */}
      <div className="hero-controls" style={multiple ? undefined : { display: 'none' }}>
        <div className="container">
          <div className="hero-pagination" ref={pagRef} />
          <div className="hero-arrows">
            <button type="button" className="circle-btn hero-prev" ref={prevRef} aria-label="Previous slide"><i className="bi bi-arrow-left" /></button>
            <button type="button" className="circle-btn hero-next" ref={nextRef} aria-label="Next slide"><i className="bi bi-arrow-right" /></button>
          </div>
        </div>
      </div>
      <Swiper
        modules={[Autoplay, EffectFade, Keyboard, Navigation, Pagination]}
        loop={multiple}
        speed={900}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        autoplay={multiple ? { delay: 5500, disableOnInteraction: false, pauseOnMouseEnter: true } : false}
        keyboard={{ enabled: true }}
        onBeforeInit={swiper => {
          swiper.params.navigation.prevEl = prevRef.current;
          swiper.params.navigation.nextEl = nextRef.current;
          swiper.params.pagination.el = pagRef.current;
        }}
        navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
        pagination={{ el: pagRef.current, clickable: true }}
      >
        {slides.map(slide => (
          <SwiperSlide key={slide.id}><HeroSlide slide={slide} /></SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}

export default function Home() {
  useDocumentTitle('BHVA textiles | Premium Fabric Manufacturer & Wholesale Supplier');
  const { openCallback } = useEnquiry();
  const {
    CATEGORIES, COLLECTIONS, getNewestProducts, getPopularProducts, getProductsByCollection,
    testimonials, clients, stats
  } = useSite();

  return (
    <>
      <Hero />

      {/* Trust strip */}
      <div className="hero-strip">
        <div className="container">
          <div className="row">
            <div className="col-6 col-lg-3"><div className="item"><i className="bi bi-award" /> ISO 9001 Certified</div></div>
            <div className="col-6 col-lg-3"><div className="item"><i className="bi bi-boxes" /> {stats.qualities}+ Fabric Qualities</div></div>
            <div className="col-6 col-lg-3"><div className="item"><i className="bi bi-truck" /> Pan-India &amp; Export</div></div>
            <div className="col-6 col-lg-3"><div className="item"><i className="bi bi-scissors" /> Free Swatch Samples</div></div>
          </div>
        </div>
      </div>

      {/* Featured categories */}
      <section className="section">
        <div className="container">
          <div className="section-head-row">
            <Reveal className="section-head left">
              <span className="eyebrow">Shop by Fabric</span>
              <h2>Featured Categories</h2>
              <p>{CATEGORIES.length} fabric families, hundreds of qualities — each with detailed specifications and ready shade cards.</p>
            </Reveal>
            <Reveal as={Link} to="/categories" className="btn btn-outline-dark">All Categories <i className="bi bi-arrow-right" /></Reveal>
          </div>
          <div className="row g-3 g-lg-4">
            {CATEGORIES.slice(0, 8).map(c => (
              <Reveal key={c.slug} className="col-6 col-lg-3"><CategoryCard category={c} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      <ProductCarouselSection className="section bg-ivory" eyebrow="Best Sellers" title="Popular Fabrics"
        description="The qualities our buyers re-order most — trusted for consistency, hand-feel and value."
        products={getPopularProducts(10)} />

      {/* Why choose us */}
      <section className="section">
        <div className="container">
          <div className="row g-4 g-lg-5 align-items-stretch">
            <Reveal className="col-lg-5">
              <div className="why-image">
                <img src={asset('images/banners/about-quality.jpg')} alt="Fabric rolls in our quality control area" loading="lazy" />
                <div className="why-badge">
                  <strong>{stats.years}+</strong>
                  <span>Years of textile<br />manufacturing expertise</span>
                </div>
              </div>
            </Reveal>
            <div className="col-lg-7">
              <Reveal className="section-head left">
                <span className="eyebrow">Why Choose Us</span>
                <h2>A fabric partner built for B2B buyers</h2>
                <p>From sampling to bulk dispatch, we make sourcing fabric simple, transparent and reliable.</p>
              </Reveal>
              <div className="row g-3 g-md-4">
                {FEATURES.map(f => (
                  <Reveal key={f.title} className="col-md-6">
                    <div className="feature-card">
                      <div className="feature-icon"><i className={`bi ${f.icon}`} /></div>
                      <h5>{f.title}</h5>
                      <p>{f.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured collections */}
      <section className="section bg-sand">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Curated for You</span>
            <h2>Featured Collections</h2>
            <p>Premium weaves, trending prints and fresh arrivals — curated by our design and sourcing team.</p>
            <div className="divider-gold" />
          </Reveal>
          <div className="row g-3 g-lg-4 home-collections">
            {COLLECTIONS.map((c, i) => (
              <Reveal key={c.slug} className={i === 0 ? 'col-lg-6 col-tall' : 'col-md-6 col-lg-3'}>
                <Link to={`/collections#col-${c.slug}`} className={`collection-tile${i === 0 ? ' tall' : ''}`}>
                  <img src={c.image} alt={c.name} loading="lazy" />
                  <div className="collection-tile-text">
                    <span>{c.tagline}</span>
                    <h3>{c.name}</h3>
                    <em>{getProductsByCollection(c.slug).length} fabrics <i className="bi bi-arrow-right" /></em>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ProductCarouselSection eyebrow="Just Landed" title="New Arrivals"
        description="Fresh qualities and colourways added to the catalogue this season."
        products={getNewestProducts(8)} />

      {/* CTA */}
      <section className="pb-5">
        <div className="container">
          <Reveal className="cta-band">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <span className="eyebrow text-gold">Bulk &amp; Wholesale Pricing</span>
                <h2>Need a price for your next production run?</h2>
                <p className="mb-0">Tell us the fabric, quantity and delivery location — our sales team will send a detailed quotation within 24 working hours.</p>
                <ul className="cta-points">
                  <li><i className="bi bi-check-circle" /> Slab-wise bulk rates</li>
                  <li><i className="bi bi-check-circle" /> Free swatches</li>
                  <li><i className="bi bi-check-circle" /> Custom shades &amp; prints</li>
                </ul>
              </div>
              <div className="col-lg-5 text-lg-end">
                <div className="d-flex flex-wrap gap-3 justify-content-lg-end">
                  <Link to="/enquiry" className="btn btn-gold btn-lg"><i className="bi bi-tag" /> Request Pricing</Link>
                  <button type="button" className="btn btn-outline-light btn-lg" onClick={() => openCallback()}><i className="bi bi-telephone" /> Talk to Sales</button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      {(testimonials.length > 0 || clients.length > 0) && <section className="section bg-ivory">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Testimonials</span>
            <h2>Trusted by brands &amp; boutiques</h2>
            <p>What our buyers say about working with SutraWeave.</p>
            <div className="divider-gold" />
          </Reveal>
          {testimonials.length > 0 && <Reveal>
            <Swiper
              id="testimonialSlider"
              modules={[Autoplay, Pagination]}
              loop={testimonials.length > 3}
              speed={700}
              spaceBetween={24}
              autoplay={{ delay: 6000, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              breakpoints={{ 768: { slidesPerView: 2 }, 1200: { slidesPerView: 3 } }}
            >
              {testimonials.map(t => (
                <SwiperSlide key={t.id}>
                  <div className="testimonial-card">
                    <span className="quote-mark">&ldquo;</span>
                    <div className="stars" aria-label={`${t.rating} out of 5`}>{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                    <p>{t.text}</p>
                    <div className="testimonial-person">
                      <span className="avatar">{t.name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()}</span>
                      <div><strong>{t.name}</strong><small>{t.role}</small></div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </Reveal>}
          {clients.length > 0 && (
            <Reveal className="clients-strip mt-5" aria-label="Some of our clients">
              {clients.map(c => <span key={c}>{c}</span>)}
            </Reveal>
          )}
        </div>
      </section>}
    </>
  );
}
