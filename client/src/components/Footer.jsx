import { useState } from 'react';
import { Link } from 'react-router-dom';
import { NAV_LINKS, telHref } from '../data/company';
import { useSite } from '../context/SiteContext';
import { submitForm } from '../utils/submit';
import { useToast } from '../context/ToastContext';
import { isValidEmail } from '../utils/validation';
import useScrolledPast from '../hooks/useScrollY';
import { Brand } from './Header';

function Newsletter() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [busy, setBusy] = useState(false);
  const onSubmit = async e => {
    e.preventDefault();
    const ok = isValidEmail(email);
    setInvalid(!ok);
    if (!ok || busy) return;
    setBusy(true);
    try {
      const res = await submitForm('newsletter', { email: email.trim() });
      setEmail('');
      toast(res.already ? 'You are already subscribed — thank you!' : 'Thank you for subscribing! You will receive our next trade update.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally { setBusy(false); }
  };
  return (
    <form className="newsletter-form" noValidate onSubmit={onSubmit}>
      <input type="email" className={`form-control${invalid ? ' is-invalid' : ''}`} placeholder="Your business email"
             aria-label="Email address" required value={email} onChange={e => setEmail(e.target.value)} />
      <button className="btn btn-gold" type="submit" disabled={busy}>{busy ? 'Subscribing…' : 'Subscribe'}</button>
      <div className="invalid-feedback">Please enter a valid email address.</div>
    </form>
  );
}

export default function Footer() {
  const showTop = useScrolledPast(500);
  const { company: c, social, CATEGORIES } = useSite();
  return (
    <>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-newsletter">
            <div>
              <h4>Get new collections &amp; price updates</h4>
              <p>Monthly trade newsletter for buyers, brands and boutiques. No spam.</p>
            </div>
            <Newsletter />
          </div>
          <div className="row g-4">
            <div className="col-lg-4">
              <Brand className="navbar-brand footer-brand" />
              {c.footerAbout && <p className="mt-3">{c.footerAbout}</p>}
              <div className="footer-social">
                {social.map(s => (
                  <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}><i className={`bi ${s.icon}`} /></a>
                ))}
              </div>
            </div>
            <div className="col-6 col-md-4 col-lg-2">
              <h6>Quick Links</h6>
              <ul>
                {NAV_LINKS.map(l => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
                <li><Link to="/enquiry">Get a Quote</Link></li>
              </ul>
            </div>
            <div className="col-6 col-md-4 col-lg-3">
              <h6>Fabric Categories</h6>
              <ul className="two-col">
                {CATEGORIES.map(cat => <li key={cat.slug}><Link to={`/products?category=${cat.slug}`}>{cat.name}</Link></li>)}
              </ul>
            </div>
            <div className="col-md-4 col-lg-3">
              <h6>Contact Us</h6>
              <ul className="footer-contact">
                {c.address && <li><i className="bi bi-geo-alt" /><span>{c.address}</span></li>}
                {c.phone && <li><i className="bi bi-telephone" /><a href={`tel:${telHref(c.phone)}`}>{c.phone}</a></li>}
                {c.email && <li><i className="bi bi-envelope" /><a href={`mailto:${c.email}`}>{c.email}</a></li>}
                {c.hours && <li><i className="bi bi-clock" /><span>{c.hours}</span></li>}
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>&copy; {new Date().getFullYear()} {c.name}. All rights reserved.</span>
            <span>{c.gstin && <>GSTIN: {c.gstin} · </>}<Link to="/contact">Privacy</Link> · <Link to="/contact">Terms</Link></span>
          </div>
        </div>
      </footer>
      {c.whatsapp && <a href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`} className="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
        <i className="bi bi-whatsapp" />
      </a>}
      <button type="button" className={`back-to-top${showTop ? ' show' : ''}`} aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <i className="bi bi-arrow-up" />
      </button>
    </>
  );
}
