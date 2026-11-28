/* Small shared UI pieces for admin pages */
import { mediaUrl } from '../../api/client';

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="adm-page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="d-flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Loading() {
  return <div className="adm-center py-5"><div className="spinner-border text-secondary" role="status" /></div>;
}

export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="alert alert-danger d-flex align-items-center gap-2">
      <i className="bi bi-exclamation-triangle-fill" /><span className="flex-grow-1">{message}</span>
      {onRetry && <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function Empty({ icon = 'bi-inbox', children }) {
  return <div className="adm-empty"><i className={`bi ${icon}`} /><p>{children}</p></div>;
}

export function Thumb({ src, size = 48, alt = '' }) {
  return src
    ? <img src={mediaUrl(src)} alt={alt} className="adm-thumb" style={{ width: size, height: size }} />
    : <span className="adm-thumb adm-thumb-empty" style={{ width: size, height: size }}><i className="bi bi-image" /></span>;
}

export function ActiveBadge({ active }) {
  return <span className={`badge rounded-pill ${active ? 'text-bg-success' : 'text-bg-secondary'}`}>{active ? 'Active' : 'Hidden'}</span>;
}

export function Switch({ id, checked, onChange, label }) {
  return (
    <div className="form-check form-switch">
      <input className="form-check-input" type="checkbox" role="switch" id={id} checked={!!checked} onChange={e => onChange(e.target.checked)} />
      {label && <label className="form-check-label" htmlFor={id}>{label}</label>}
    </div>
  );
}

export const STATUS_LABEL = { new: 'New', 'in-progress': 'In progress', closed: 'Closed' };
export const STATUS_CLASS = { new: 'text-bg-warning', 'in-progress': 'text-bg-info', closed: 'text-bg-secondary' };
export const TYPE_LABEL = { quote: 'Quote', callback: 'Callback', enquiry: 'Enquiry', contact: 'Contact', newsletter: 'Newsletter' };
export const TYPE_ICON = { quote: 'bi-tag', callback: 'bi-telephone', enquiry: 'bi-clipboard-check', contact: 'bi-envelope', newsletter: 'bi-newspaper' };

export const fmtDate = d => (d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
