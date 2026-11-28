import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useToast } from '../../context/ToastContext';
import { API_BASE } from '../../api/client';
import useBootstrapModal from '../../hooks/useBootstrapModal';
import { Empty, ErrorBox, fmtDate, Loading, PageHeader, STATUS_CLASS, STATUS_LABEL, TYPE_ICON, TYPE_LABEL } from '../components/ui';

const DETAIL_FIELDS = [
  ['ref', 'Reference'], ['name', 'Name'], ['company', 'Company'], ['email', 'Email'], ['phone', 'Phone'],
  ['productName', 'Fabric'], ['productCode', 'Fabric code'], ['collectionSlug', 'Collection'], ['quantity', 'Quantity'], ['unit', 'Unit'],
  ['colour', 'Colour'], ['city', 'Delivery city'], ['timeline', 'Required by'], ['preferredTime', 'Preferred call time'],
  ['subject', 'Subject'], ['message', 'Message']
];

export default function Enquiries() {
  const { request, token } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || '';
  const status = params.get('status') || '';
  const page = Number(params.get('page')) || 1;
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [modalRef, showModal, hideModal] = useBootstrapModal(() => setSelected(null));

  const setFilter = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    if (k !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  const load = useCallback(() => {
    setError('');
    const qs = new URLSearchParams({ page, limit: 20 });
    if (type) qs.set('type', type);
    if (status) qs.set('status', status);
    if (q.trim()) qs.set('q', q.trim());
    request(`/submissions?${qs}`).then(setData).catch(e => setError(e.message));
  }, [request, type, status, page, q]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const open = item => { setSelected(item); setNotes(item.notes || ''); showModal(); };

  const update = async (item, patch, msg = 'Updated.') => {
    try {
      const saved = await request(`/submissions/${item._id}`, { method: 'PATCH', body: patch });
      setData(d => ({ ...d, items: d.items.map(x => (x._id === saved._id ? saved : x)) }));
      if (selected?._id === saved._id) setSelected(saved);
      toast(msg);
    } catch (e) { toast(e.message, 'error'); }
  };

  const remove = async item => {
    if (!window.confirm(`Delete ${item.ref}? This cannot be undone.`)) return;
    try {
      await request(`/submissions/${item._id}`, { method: 'DELETE' });
      hideModal(); toast('Deleted.'); load();
    } catch (e) { toast(e.message, 'error'); }
  };

  const exportCsv = async () => {
    const qs = new URLSearchParams();
    if (type) qs.set('type', type);
    if (status) qs.set('status', status);
    if (q.trim()) qs.set('q', q.trim());
    try {
      const res = await fetch(`${API_BASE}/api/admin/submissions/export.csv?${qs}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Export failed.');
      const url = URL.createObjectURL(await res.blob());
      const a = Object.assign(document.createElement('a'), { href: url, download: `sutraweave-${type || 'all'}-submissions.csv` });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { toast(e.message, 'error'); }
  };

  const newBy = data?.newByType || {};

  return (
    <>
      <PageHeader title="Enquiries & leads" subtitle="Everything submitted through the website forms.">
        <button type="button" className="btn btn-outline-dark" onClick={exportCsv}><i className="bi bi-download" /> Export CSV</button>
      </PageHeader>

      <div className="adm-tabs mb-3">
        <button type="button" className={!type ? 'active' : ''} onClick={() => setFilter('type', '')}>All</button>
        {Object.keys(TYPE_LABEL).map(t => (
          <button type="button" key={t} className={type === t ? 'active' : ''} onClick={() => setFilter('type', t)}>
            <i className={`bi ${TYPE_ICON[t]}`} /> {TYPE_LABEL[t]}{newBy[t] ? <span className="badge text-bg-warning ms-1">{newBy[t]}</span> : null}
          </button>
        ))}
      </div>

      <div className="adm-card mb-3">
        <div className="row g-2">
          <div className="col-md-8">
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input type="search" className="form-control" placeholder="Search name, email, phone, company, ref…" value={q}
                     onChange={e => { setQ(e.target.value); if (page !== 1) setFilter('page', ''); }} />
            </div>
          </div>
          <div className="col-md-4">
            <select className="form-select" value={status} onChange={e => setFilter('status', e.target.value)} aria-label="Filter by status">
              <option value="">Any status</option>
              {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>
      </div>

      <ErrorBox message={error} onRetry={load} />
      {!data ? <Loading /> : data.items.length === 0 ? <Empty icon="bi-inbox">No submissions match these filters.</Empty> : (
        <>
          <div className="adm-card p-0">
            <div className="table-responsive">
              <table className="table adm-table adm-table-hover align-middle mb-0">
                <thead><tr><th>Date</th><th>Type</th><th>From</th><th>Contact</th><th>Fabric / Subject</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {data.items.map(r => (
                    <tr key={r._id} onClick={() => open(r)} className={r.status === 'new' ? 'is-new' : ''}>
                      <td className="small text-nowrap">{fmtDate(r.createdAt)}<div className="text-muted">{r.ref}</div></td>
                      <td className="text-nowrap"><i className={`bi ${TYPE_ICON[r.type]}`} /> {TYPE_LABEL[r.type]}</td>
                      <td><strong>{r.name || '—'}</strong>{r.company && <div className="small text-muted">{r.company}</div>}</td>
                      <td className="small">{r.phone}{r.phone && r.email && <br />}{r.email}</td>
                      <td className="small">{r.productName || r.subject || '—'}{r.quantity && <div className="text-muted">{r.quantity} {r.unit}</div>}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <select className="form-select form-select-sm adm-status" value={r.status} onChange={e => update(r, { status: e.target.value }, 'Status updated.')} aria-label="Status">
                          {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                      </td>
                      <td className="text-end"><i className="bi bi-chevron-right text-muted" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="d-flex justify-content-between align-items-center mt-3 small">
            <span className="text-muted">{data.total} result{data.total === 1 ? '' : 's'}</span>
            <div className="btn-group">
              <button type="button" className="btn btn-sm btn-outline-dark" disabled={page <= 1} onClick={() => setFilter('page', String(page - 1))}>‹ Prev</button>
              <span className="btn btn-sm btn-light disabled">Page {data.page} of {data.pages}</span>
              <button type="button" className="btn btn-sm btn-outline-dark" disabled={page >= data.pages} onClick={() => setFilter('page', String(page + 1))}>Next ›</button>
            </div>
          </div>
        </>
      )}

      <div className="modal fade" tabIndex={-1} ref={modalRef} aria-hidden="true">
        <div className="modal-dialog modal-lg modal-dialog-scrollable modal-fullscreen-sm-down">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{selected && <><i className={`bi ${TYPE_ICON[selected.type]}`} /> {TYPE_LABEL[selected.type]} — {selected.ref}</>}</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" />
            </div>
            {selected && (
              <div className="modal-body">
                <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
                  <span className={`badge ${STATUS_CLASS[selected.status]}`}>{STATUS_LABEL[selected.status]}</span>
                  <span className="small text-muted">Received {fmtDate(selected.createdAt)}</span>
                  {selected.sample && <span className="badge text-bg-light"><i className="bi bi-scissors" /> Wants samples</span>}
                </div>
                <dl className="adm-dl">
                  {DETAIL_FIELDS.filter(([k]) => selected[k]).map(([k, label]) => (
                    <div key={k}><dt>{label}</dt><dd>{k === 'email' ? <a href={`mailto:${selected.email}`}>{selected.email}</a>
                      : k === 'phone' ? <a href={`tel:${selected.phone.replace(/[^\d+]/g, '')}`}>{selected.phone}</a>
                      : selected[k]}</dd></div>
                  ))}
                </dl>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {selected.phone && <a className="btn btn-sm btn-success" href={`https://wa.me/91${selected.phone.replace(/\D/g, '').slice(-10)}`} target="_blank" rel="noopener noreferrer"><i className="bi bi-whatsapp" /> WhatsApp</a>}
                  {selected.email && <a className="btn btn-sm btn-outline-dark" href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: your enquiry ${selected.ref}`)}`}><i className="bi bi-reply" /> Reply by email</a>}
                </div>
                <label className="form-label" htmlFor="admNotes">Internal notes</label>
                <textarea id="admNotes" className="form-control mb-2" rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Quoted ₹ / follow-up date / sample sent…" />
                <div className="d-flex flex-wrap gap-2 justify-content-between">
                  <div className="d-flex gap-2">
                    <select className="form-select" value={selected.status} onChange={e => update(selected, { status: e.target.value }, 'Status updated.')} aria-label="Status">
                      {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <button type="button" className="btn btn-dark text-nowrap" onClick={() => update(selected, { notes }, 'Notes saved.')}>Save notes</button>
                  </div>
                  <button type="button" className="btn btn-outline-danger" onClick={() => remove(selected)}><i className="bi bi-trash" /> Delete</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
