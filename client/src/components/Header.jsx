import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Offcanvas } from 'bootstrap';
import { NAV_LINKS, telHref } from '../data/company';
import { useSite } from '../context/SiteContext';
import { asset } from '../data/catalog';
import useScrolledPast from '../hooks/useScrollY';

function closeMobileNav() {
  const el = document.getElementById('mobileNav');
  if (el) Offcanvas.getInstance(el)?.hide();
}

export function Brand({ size = 42, id, className = 'navbar-brand', onClick }) {
  return (
    <Link className={className} to="/" id={id} onClick={onClick}>
      <img src={asset('images/icons/logos.png')} alt="" width={size} height={size} />
      {/* <span><strong>BHVA</strong><small>Febrics & Garments</small></span> */}
      <span><strong>BHVA</strong><small>(Garments and Textiles)</small><small>A unit of VANS TRADING COMPANY</small></span>
      {/* <span><strong>BHVA</strong><small>A unit of VANS TRADING COMPANY</small></span>  */}
    </Link>
  );
}

export default function Header() {
  const { company: c, social } = useSite();
  const scrolled = useScrolledPast(40);
  const { pathname } = useLocation();

  // Safety net: close the offcanvas whenever the route changes
  useEffect(() => { closeMobileNav(); }, [pathname]);

  return (
    <header id="site-header">
      <div className="topbar d-none d-lg-block">
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-flex gap-4">
            {c.phone && <a href={`tel:${telHref(c.phone)}`}><i className="bi bi-telephone" /> {c.phone}</a>}
            {c.email && <a href={`mailto:${c.email}`}><i className="bi bi-envelope" /> {c.email}</a>}
            {c.hours && <span><i className="bi bi-clock" /> {c.hours}</span>}
          </div>
          <div className="d-flex gap-3">
            {social.map(s => (
              <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}><i className={`bi ${s.icon}`} /></a>
            ))}
          </div>
        </div>
      </div>
      <nav className={`navbar navbar-expand-lg main-nav${scrolled ? ' scrolled' : ''}`} id="mainNav" aria-label="Main navigation">
        <div className="container">
          <Brand />
          <button className="navbar-toggler" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileNav"
            aria-controls="mobileNav" aria-label="Open menu">
            <i className="bi bi-list" />
          </button>
          <div className="offcanvas offcanvas-end" tabIndex={-1} id="mobileNav" aria-labelledby="mobileNavLabel">
            <div className="offcanvas-header">
              <Brand size={38} id="mobileNavLabel" onClick={closeMobileNav} />
              <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close" />
            </div>
            <div className="offcanvas-body">
              <ul className="navbar-nav ms-auto align-items-lg-center">
                {NAV_LINKS.map(l => (
                  <li className="nav-item" key={l.to}>
                    <NavLink className="nav-link" to={l.to} end={l.end} onClick={closeMobileNav}>{l.label}</NavLink>
                  </li>
                ))}
              </ul>
              <NavLink to="/enquiry" className="btn btn-gold ms-lg-3 mt-3 mt-lg-0 nav-cta" onClick={closeMobileNav}>
                <i className="bi bi-chat-square-text" /> Get a Quote
              </NavLink>
              <div className="mobile-nav-contact d-lg-none">
                {c.phone && <a href={`tel:${telHref(c.phone)}`}><i className="bi bi-telephone" /> {c.phone}</a>}
                <a href={`mailto:${c.email}`}><i className="bi bi-envelope" /> {c.email}</a>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
