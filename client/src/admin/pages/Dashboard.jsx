import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { adminUrl } from '../config';
import { ErrorBox, fmtDate, Loading, PageHeader, STATUS_CLASS, STATUS_LABEL, TYPE_ICON, TYPE_LABEL } from '../components/ui';

function StatCard({ icon, label, value, to, tone = '' }) {
  const body = (
    <div className={`adm-stat ${tone}`}>
      <i className={`bi ${icon}`} />
      <div><strong>{value}</strong><span>{label}</span></div>
    </div>
  );
  return to ? <Link to={to} className="text-reset text-decoration-none">{body}</Link> : body;
}

/** Last 14 days as simple bars */
function MiniChart({ perDay }) {
  const days = [...Array(14)].map((_, i) => {
    const d = new Date(Date.now() - (13 - i) * 864e5);
    const key = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    return { key, label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), n: perDay.find(p => p._id === key)?.n || 0 };
  });
  const max = Math.max(1, ...days.map(d => d.n));
  return (
    <div className="adm-chart" role="img" aria-label="Submissions per day, last 14 days">
      {days.map(d => (
        <div key={d.key} className="adm-chart-col" title={`${d.label}: ${d.n}`}>
          <span className="adm-chart-n">{d.n || ''}</span>
          <div className="adm-chart-bar" style={{ height: `${(d.n / max) * 100}%` }} />
          <small>{d.label.split(' ')[0]}</small>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { request, admin } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    request('/stats').then(setData).catch(e => setError(e.message));
  }, [request]);
  useEffect(load, [load]);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <Loading />;
  const t = type => data.byType[type] || { total: 0, new: 0 };

  return (
    <>
      <PageHeader title={`Welcome, ${admin?.name || 'Admin'}`} subtitle="Here's what's happening on your website.">
        <Link to={adminUrl('products/new')} className="btn btn-dark"><i className="bi bi-plus-lg" /> Add product</Link>
      </PageHeader>

      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><StatCard icon="bi-inbox" label="New enquiries" value={data.newCount} to={adminUrl('enquiries?status=new')} tone="warn" /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-calendar3" label="Leads in last 30 days" value={data.last30} to={adminUrl('enquiries')} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-box-seam" label={`Products (${data.activeProducts} live)`} value={data.products} to={adminUrl('products')} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-grid" label="Categories / Collections" value={`${data.categories} / ${data.collections}`} to={adminUrl('categories')} /></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <div className="adm-card h-100">
            <h2 className="adm-card-title">Leads — last 14 days</h2>
            <MiniChart perDay={data.perDay} />
          </div>
        </div>
        <div className="col-lg-4">
          <div className="adm-card h-100">
            <h2 className="adm-card-title">By form</h2>
            <ul className="adm-list">
              {Object.keys(TYPE_LABEL).map(type => (
                <li key={type}>
                  <Link to={adminUrl(`enquiries?type=${type}`)}><i className={`bi ${TYPE_ICON[type]}`} /> {TYPE_LABEL[type]}</Link>
                  <span>{t(type).new > 0 && <span className="badge text-bg-warning me-2">{t(type).new} new</span>}{t(type).total}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          <div className="adm-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="adm-card-title mb-0">Recent submissions</h2>
              <Link to={adminUrl('enquiries')} className="small">View all <i className="bi bi-arrow-right" /></Link>
            </div>
            {data.recent.length === 0 ? <p className="text-muted small mb-0">No submissions yet.</p> : (
              <div className="table-responsive">
                <table className="table adm-table align-middle mb-0">
                  <thead><tr><th>Ref</th><th>Type</th><th>From</th><th>Fabric</th><th>Status</th><th>Date</th></tr></thead>
                  <tbody>
                    {data.recent.map(r => (
                      <tr key={r._id}>
                        <td className="text-nowrap small">{r.ref}</td>
                        <td><i className={`bi ${TYPE_ICON[r.type]}`} /> {TYPE_LABEL[r.type]}</td>
                        <td>{r.name || r.email || r.phone}</td>
                        <td className="small">{r.productName || '—'}</td>
                        <td><span className={`badge ${STATUS_CLASS[r.status]}`}>{STATUS_LABEL[r.status]}</span></td>
                        <td className="small text-nowrap">{fmtDate(r.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="adm-card">
            <h2 className="adm-card-title">Most enquired fabrics</h2>
            {data.topProducts.length === 0 ? <p className="text-muted small mb-0">No product enquiries yet.</p> : (
              <ol className="adm-rank">
                {data.topProducts.map(p => <li key={p._id}><span>{p._id}</span><strong>{p.n}</strong></li>)}
              </ol>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
