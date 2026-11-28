import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { adminUrl } from '../config';
import { asset } from '../../data/catalog';

const NAV = [
  { to: '', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
  { group: 'Catalogue' },
  { to: 'products', label: 'Products', icon: 'bi-box-seam' },
  { to: 'categories', label: 'Categories', icon: 'bi-grid' },
  { to: 'collections', label: 'Collections', icon: 'bi-collection' },
  { group: 'Website' },
  { to: 'hero-slides', label: 'Hero Slider', icon: 'bi-images' },
  { to: 'testimonials', label: 'Testimonials', icon: 'bi-chat-quote' },
  { to: 'settings', label: 'Site Settings', icon: 'bi-sliders' },
  { group: 'Leads' },
  { to: 'enquiries', label: 'Enquiries', icon: 'bi-inbox' },
  { group: 'Account' },
  { to: 'account', label: 'My Account', icon: 'bi-person-gear' }
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { document.title = 'Admin | BHVA textiles'; }, []);

  return (
    <div className={`adm-shell${open ? ' nav-open' : ''}`}>
      <aside className="adm-sidebar">
        <Link to={adminUrl()} className="adm-brand">
          <img src={asset('images/icons/logos.png')} alt="" width="36" height="36" />
          <span><strong>BHVA</strong><small>Admin Panel</small></span>
        </Link>
        <nav className="adm-nav">
          {NAV.map((n, i) => n.group
            ? <div className="adm-nav-group" key={i}>{n.group}</div>
            : (
              <NavLink key={n.to} to={adminUrl(n.to)} end={n.end} className="adm-nav-link">
                <i className={`bi ${n.icon}`} /> {n.label}
              </NavLink>
            ))}
        </nav>
        <div className="adm-sidebar-foot">
          <a href="/" target="_blank" rel="noopener noreferrer"><i className="bi bi-box-arrow-up-right" /> View website</a>
        </div>
      </aside>
      <div className="adm-backdrop" onClick={() => setOpen(false)} />
      <div className="adm-main">
        <header className="adm-topbar">
          <button type="button" className="btn btn-light d-lg-none" onClick={() => setOpen(o => !o)} aria-label="Toggle menu">
            <i className="bi bi-list" />
          </button>
          <div className="ms-auto d-flex align-items-center gap-3">
            <span className="small text-muted d-none d-sm-inline"><i className="bi bi-person-circle" /> {admin?.name || admin?.email}</span>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={logout}><i className="bi bi-box-arrow-right" /> Log out</button>
          </div>
        </header>
        <main className="adm-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
