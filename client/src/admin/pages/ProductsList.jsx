import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useToast } from '../../context/ToastContext';
import { adminUrl } from '../config';
import { ActiveBadge, Empty, ErrorBox, Loading, PageHeader, Switch, Thumb } from '../components/ui';

export default function ProductsList() {
  const { request } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    const qs = new URLSearchParams();
    if (q.trim()) qs.set('q', q.trim());
    if (category) qs.set('category', category);
    request(`/products?${qs}`).then(setItems).catch(e => setError(e.message));
  }, [request, q, category]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { request('/categories').then(setCats).catch(() => {}); }, [request]);

  const toggle = async p => {
    try {
      await request(`/products/${p._id}`, { method: 'PUT', body: { active: !p.active } });
      setItems(list => list.map(x => (x._id === p._id ? { ...x, active: !p.active } : x)));
      toast(`"${p.name}" is now ${p.active ? 'hidden' : 'live'} on the website.`);
    } catch (e) { toast(e.message, 'error'); }
  };

  const remove = async p => {
    if (!window.confirm(`Delete "${p.name}"? Its images will also be deleted. This cannot be undone.`)) return;
    try {
      await request(`/products/${p._id}`, { method: 'DELETE' });
      setItems(list => list.filter(x => x._id !== p._id));
      toast('Product deleted.');
    } catch (e) { toast(e.message, 'error'); }
  };

  return (
    <>
      <PageHeader title="Products" subtitle="Fabrics shown in the catalogue, carousels and enquiry forms.">
        <Link to={adminUrl('products/new')} className="btn btn-dark"><i className="bi bi-plus-lg" /> Add product</Link>
      </PageHeader>

      <div className="adm-card mb-3">
        <div className="row g-2">
          <div className="col-md-8">
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-search" /></span>
              <input type="search" className="form-control" placeholder="Search by name, code or composition…" value={q} onChange={e => setQ(e.target.value)} />
            </div>
          </div>
          <div className="col-md-4">
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by category">
              <option value="">All categories</option>
              {cats.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <ErrorBox message={error} onRetry={load} />
      {!items ? <Loading /> : items.length === 0 ? <Empty icon="bi-box-seam">No products found.</Empty> : (
        <div className="adm-card p-0">
          <div className="table-responsive">
            <table className="table adm-table align-middle mb-0">
              <thead><tr><th style={{ width: 64 }} /><th>Name</th><th>Code</th><th>Category</th><th>GSM</th><th>Images</th><th>Live</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {items.map(p => (
                  <tr key={p._id}>
                    <td><Thumb src={p.images?.[0]} alt={p.name} /></td>
                    <td><Link to={adminUrl(`products/${p._id}`)} className="fw-semibold text-reset">{p.name}</Link><div className="small text-muted text-truncate" style={{ maxWidth: 280 }}>{p.shortDesc}</div></td>
                    <td><code>{p.code}</code></td>
                    <td>{p.category?.name || <span className="text-danger">Missing</span>}</td>
                    <td>{p.gsm}</td>
                    <td>{p.images?.length || 0}</td>
                    <td><div className="d-flex align-items-center gap-2"><Switch id={`a-${p._id}`} checked={p.active} onChange={() => toggle(p)} /><ActiveBadge active={p.active} /></div></td>
                    <td className="text-end text-nowrap">
                      <a href={`/products/${p.code}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-light" title="View on website"><i className="bi bi-eye" /></a>{' '}
                      <Link to={adminUrl(`products/${p._id}`)} className="btn btn-sm btn-outline-dark"><i className="bi bi-pencil" /> Edit</Link>{' '}
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}><i className="bi bi-trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
