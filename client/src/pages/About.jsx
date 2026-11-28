import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';
import Counter from '../components/Counter';
import { useEnquiry } from '../context/EnquiryContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { asset } from '../data/catalog';
import { useSite } from '../context/SiteContext';


const TIMELINE = [
  { year: '2004', title: 'Founded in Surat', text: 'Started with 12 shuttle looms producing polyester and georgette.' },
  { year: '2010', title: 'Cotton & linen division', text: 'Added air-jet looms for shirting cottons and linen blends.' },
  { year: '2015', title: 'Dyeing & processing house', text: 'Commissioned in-house dyeing and finishing with ETP water recycling.' },
  { year: '2019', title: 'Export expansion', text: 'Began shipping to the UAE, UK, EU and Southeast Asia.' },
  { year: '2024', title: 'Digital print studio', text: 'Launched high-speed digital printing and a 3,000-design library.' }
];

const CAPABILITIES = [
  { icon: 'bi-gear-wide-connected', title: 'Weaving', text: '180 air-jet, rapier and shuttle looms including jacquard and dobby.' },
  { icon: 'bi-arrow-repeat', title: 'Knitting', text: '42 circular knitting machines for single jersey, interlock and rib.' },
  { icon: 'bi-droplet', title: 'Dyeing & Processing', text: 'Jet, jigger and continuous dyeing with computerised colour matching.' },
  { icon: 'bi-printer', title: 'Printing', text: 'Rotary screen, digital and block-print effects up to 600 dpi.' },
  { icon: 'bi-stars', title: 'Finishing', text: 'Mercerising, sanforising, peach, Teflon and anti-microbial finishes.' },
  { icon: 'bi-box-seam', title: 'Warehousing', text: '80,000 sq ft warehouse with ready stock of 200+ running qualities.' }
];

const QA_POINTS = [
  'GSM, width and construction verified for every lot',
  'Colour fastness to washing, rubbing & light (ISO 105)',
  'Dimensional stability / shrinkage and pilling tests',
  'Spectrophotometer shade matching across lots',
  'Third-party testing (SGS, Intertek) available on request'
];

const CERTS = [
  { icon: 'bi-award', title: 'ISO 9001', sub: 'Quality Mgmt' },
  { icon: 'bi-shield-check', title: 'OEKO-TEX', sub: 'Standard 100' },
  { icon: 'bi-tree', title: 'GOTS', sub: 'Organic Lines' },
  { icon: 'bi-recycle', title: 'ZLD', sub: 'Water Recycling' }
];

export default function About() {
  useDocumentTitle('About Us | BHVA textiles');
  const { openCallback } = useEnquiry();
  const { stats, CATEGORIES } = useSite();
  const STATS = [
    { end: stats.years, suffix: '+', label: 'Years of Experience' },
    { end: stats.clients, suffix: '+', label: 'B2B Clients Served' },
    { end: stats.qualities, suffix: '+', label: 'Fabric Qualities' },
    { end: stats.countries, suffix: '', label: 'Export Countries' }
  ];

  return (
    <>
      <PageBanner image={asset('images/banners/about-mill.jpg')} crumb="About Us" title="Weaving trust since 2004">
        A family-run textile manufacturer from Surat, supplying premium fabrics to brands, exporters and boutiques worldwide.
      </PageBanner>

      {/* Introduction */}
      <section className="section">
        <div className="container">
          <div className="row g-5 align-items-center">
            <Reveal className="col-lg-6">
              <div className="about-img-stack">
                <img className="img-main" src={asset('images/banners/about-mill.jpg')} alt="Fabric rolls at the SutraWeave mill" />
                <img className="img-small" src={CATEGORIES.find(c => c.slug === 'silk')?.image || CATEGORIES[0]?.image || asset('images/banners/about-quality.jpg')} alt="Close-up of a fabric weave" />
                <div className="exp-badge"><strong>{stats.years}+</strong><span>Years</span></div>
              </div>
            </Reveal>
            <div className="col-lg-6">
              <Reveal className="section-head left">
                <span className="eyebrow">Who We Are</span>
                <h2>Manufacturer, wholesaler &amp; exporter of quality fabrics</h2>
              </Reveal>
              <Reveal as="p">BHVA Textiles began in 2004 as a 12-loom weaving unit in Surat, India&apos;s textile capital. Two decades later we operate an integrated facility covering weaving, knitting, dyeing, digital printing and finishing — producing over <strong>1.2 million metres of fabric every month</strong>.</Reveal>
              <Reveal as="p">We supply garment manufacturers, fashion labels, uniform makers, home-décor brands and wholesalers across India and {stats.countries} export markets. Our strength lies in combining mill-direct pricing with the service of a dedicated sourcing partner: quick sampling, honest timelines and consistent quality across every lot.</Reveal>
              <Reveal as="ul" className="check-list mt-4">
                <li><i className="bi bi-check-circle-fill" /> {stats.qualities}+ fabric qualities across {CATEGORIES.length} fabric families</li>
                <li><i className="bi bi-check-circle-fill" /> In-house dyeing, printing &amp; finishing for faster turnaround</li>
                <li><i className="bi bi-check-circle-fill" /> ISO 9001:2015, OEKO-TEX Standard 100 &amp; GOTS certified lines</li>
              </Reveal>
              <Reveal as={Link} to="/products" className="btn btn-dark btn-lg mt-4">Explore Our Fabrics <i className="bi bi-arrow-right" /></Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="section-sm bg-ivory">
        <div className="container">
          <div className="row g-4">
            <Reveal className="col-md-6">
              <div className="mv-card dark">
                <i className="bi bi-bullseye" />
                <h3>Our Mission</h3>
                <p className="mb-0">To make high-quality fabric sourcing simple and reliable for every business — by offering transparent pricing, consistent quality and responsive service from the first swatch to the final shipment.</p>
              </div>
            </Reveal>
            <Reveal className="col-md-6">
              <div className="mv-card light">
                <i className="bi bi-eye" />
                <h3>Our Vision</h3>
                <p className="mb-0">To be India&apos;s most trusted B2B fabric partner, known for responsible manufacturing, design-led innovation and long-term relationships with brands across the world.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-band section-sm">
        <div className="container">
          <div className="row g-4">
            {STATS.map(s => (
              <div className="col-6 col-lg-3" key={s.label}>
                <div className="stat"><Counter end={s.end} suffix={s.suffix} /><span>{s.label}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline + capabilities */}
      <section className="section">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5">
              <Reveal className="section-head left">
                <span className="eyebrow">Our Journey</span>
                <h2>Experience that shows in every metre</h2>
              </Reveal>
              <Reveal className="timeline">
                {TIMELINE.map(t => (
                  <div className="timeline-item" key={t.year}><strong>{t.year}</strong><h6>{t.title}</h6><p>{t.text}</p></div>
                ))}
              </Reveal>
            </div>
            <div className="col-lg-7">
              <Reveal className="section-head left">
                <span className="eyebrow">Business Expertise</span>
                <h2>Manufacturing capabilities</h2>
                <p>Vertically integrated operations give us control over quality, cost and lead times.</p>
              </Reveal>
              <div className="row g-3">
                {CAPABILITIES.map(c => (
                  <Reveal className="col-md-6" key={c.title}>
                    <div className="capability"><i className={`bi ${c.icon}`} /><div><h6>{c.title}</h6><p>{c.text}</p></div></div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quality assurance */}
      <section className="section bg-sand">
        <div className="container">
          <div className="row g-5 align-items-center">
            <Reveal className="col-lg-6 order-lg-2">
              <div className="why-image">
                <img src={asset('images/banners/about-quality.jpg')} alt="Quality inspection of fabric rolls" loading="lazy" />
                <div className="why-badge"><strong>4-pt</strong><span>Inspection on<br />every roll</span></div>
              </div>
            </Reveal>
            <div className="col-lg-6 order-lg-1">
              <Reveal className="section-head left">
                <span className="eyebrow">Quality Assurance</span>
                <h2>Tested, inspected &amp; certified</h2>
                <p>Our in-house laboratory tests every lot against international standards before it leaves the mill.</p>
              </Reveal>
              <Reveal as="ul" className="check-list">
                {QA_POINTS.map(q => <li key={q}><i className="bi bi-check-circle-fill" /> {q}</li>)}
              </Reveal>
              <div className="row g-3 mt-3">
                {CERTS.map(c => (
                  <Reveal className="col-6 col-md-3" key={c.title}>
                    <div className="cert-badge"><i className={`bi ${c.icon}`} /><strong>{c.title}</strong><small>{c.sub}</small></div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container">
          <Reveal className="cta-band">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="eyebrow text-gold">Visit or Talk to Us</span>
                <h2>Let&apos;s build your next collection together</h2>
                <p className="mb-0">Book a mill visit, request swatches or speak with a fabric specialist today.</p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <div className="d-flex flex-wrap gap-3 justify-content-lg-end">
                  <Link to="/contact" className="btn btn-gold btn-lg">Contact Us</Link>
                  <button type="button" className="btn btn-outline-light btn-lg" onClick={() => openCallback()}>Request a Callback</button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
