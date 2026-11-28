import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { useToast } from '../../context/ToastContext';
import { ErrorBox, Loading, PageHeader } from '../components/ui';

const COMPANY_FIELDS = [
  ['name', 'Company name', 'col-md-6'], ['tagline', 'Tagline', 'col-md-6'],
  ['phone', 'Phone (main)', 'col-md-4'], ['mobile', 'Mobile (second number)', 'col-md-4'], ['whatsapp', 'WhatsApp number', 'col-md-4', 'With country code, digits only — e.g. 919800012345'],
  ['email', 'Sales email', 'col-md-6'], ['exportEmail', 'Second email', 'col-md-6'],
  ['address', 'Address', 'col-12'],
  ['hours', 'Business hours', 'col-md-6'], ['closedNote', 'Closed note', 'col-md-6', 'e.g. Sunday: Closed'],
  ['gstin', 'GSTIN', 'col-md-6'], ['mapQuery', 'Google Maps location', 'col-md-6', 'Address or place name used for the map on the Contact page'],
  ['footerAbout', 'Footer “about” text', 'col-12', '', 'textarea']
];
const STAT_FIELDS = [['years', 'Years of experience'], ['clients', 'B2B clients'], ['qualities', 'Fabric qualities'], ['countries', 'Export countries']];
const ICONS = ['bi-facebook', 'bi-instagram', 'bi-linkedin', 'bi-youtube', 'bi-whatsapp', 'bi-twitter-x', 'bi-pinterest', 'bi-globe'];

export default function Settings() {
  const { request } = useAuth();
  const toast = useToast();
  const [s, setS] = useState(null);
  const [clientsText, setClientsText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    request('/settings').then(d => { setS(d); setClientsText((d.clients || []).join('\n')); }).catch(e => setError(e.message));
  }, [request]);

  if (error) return <ErrorBox message={error} />;
  if (!s) return <Loading />;

  const setCompany = (k, v) => setS(x => ({ ...x, company: { ...x.company, [k]: v } }));
  const setStat = (k, v) => setS(x => ({ ...x, stats: { ...x.stats, [k]: v } }));
  const setSocial = (i, patch) => setS(x => ({ ...x, social: x.social.map((r, k) => (k === i ? { ...r, ...patch } : r)) }));

  const save = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await request('/settings', {
        method: 'PUT',
        body: { company: s.company, social: s.social, stats: s.stats, clients: clientsText.split('\n').map(x => x.trim()).filter(Boolean) }
      });
      setS(saved);
      toast('Settings saved. Refresh the website to see the changes.');
    } catch (err) { toast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={save}>
      <PageHeader title="Site settings" subtitle="Contact details, social links and numbers used across the website.">
        <button type="submit" className="btn btn-dark" disabled={saving}>{saving ? 'Saving…' : <><i className="bi bi-check2" /> Save settings</>}</button>
      </PageHeader>

      <div className="adm-card mb-3">
        <h2 className="adm-card-title">Company & contact</h2>
        <div className="row g-3">
          {COMPANY_FIELDS.map(([k, label, col, help, type]) => (
            <div className={col} key={k}>
              <label className="form-label" htmlFor={`c-${k}`}>{label}</label>
              {type === 'textarea'
                ? <textarea id={`c-${k}`} className="form-control" rows={3} value={s.company[k] || ''} onChange={e => setCompany(k, e.target.value)} />
                : <input id={`c-${k}`} className="form-control" value={s.company[k] || ''} onChange={e => setCompany(k, e.target.value)} />}
              {help && <div className="form-text">{help}</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="adm-card mb-3 h-100">
            <h2 className="adm-card-title">Numbers</h2>
            <p className="small text-muted">Shown in the About page counters, badges and trust strip.</p>
            <div className="row g-3">
              {STAT_FIELDS.map(([k, label]) => (
                <div className="col-6" key={k}>
                  <label className="form-label" htmlFor={`s-${k}`}>{label}</label>
                  <input id={`s-${k}`} type="number" min="0" className="form-control" value={s.stats[k] ?? 0} onChange={e => setStat(k, e.target.value)} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="adm-card mb-3 h-100">
            <h2 className="adm-card-title">Client names</h2>
            <p className="small text-muted">One per line — shown in the strip under the testimonials.</p>
            <textarea className="form-control" rows={7} value={clientsText} onChange={e => setClientsText(e.target.value)} aria-label="Client names" />
          </div>
        </div>
      </div>

      <div className="adm-card mt-3">
        <h2 className="adm-card-title">Social links</h2>
        {s.social.map((r, i) => (
          <div className="row g-2 mb-2 align-items-center" key={i}>
            <div className="col-md-3">
              <div className="input-group">
                <span className="input-group-text"><i className={`bi ${r.icon || 'bi-link'}`} /></span>
                <select className="form-select" value={r.icon} onChange={e => setSocial(i, { icon: e.target.value })} aria-label="Icon">
                  {[...new Set([r.icon, ...ICONS])].filter(Boolean).map(ic => <option key={ic} value={ic}>{ic.replace('bi-', '')}</option>)}
                </select>
              </div>
            </div>
            <div className="col-md-3"><input className="form-control" placeholder="Label" value={r.label} onChange={e => setSocial(i, { label: e.target.value })} /></div>
            <div className="col-md-5"><input className="form-control" placeholder="https://…" value={r.url} onChange={e => setSocial(i, { url: e.target.value })} /></div>
            <div className="col-md-1"><button type="button" className="btn btn-outline-danger w-100" onClick={() => setS(x => ({ ...x, social: x.social.filter((_, k) => k !== i) }))} aria-label="Remove link"><i className="bi bi-x-lg" /></button></div>
          </div>
        ))}
        <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setS(x => ({ ...x, social: [...x.social, { icon: 'bi-globe', label: '', url: '' }] }))}>
          <i className="bi bi-plus" /> Add link
        </button>
      </div>
    </form>
  );
}
