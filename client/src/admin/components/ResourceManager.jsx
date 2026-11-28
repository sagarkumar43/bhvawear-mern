import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../AuthContext';
import { useToast } from '../../context/ToastContext';
import { mediaUrl } from '../../api/client';
import useBootstrapModal from '../../hooks/useBootstrapModal';
import { ActiveBadge, Empty, ErrorBox, Loading, PageHeader, Switch, Thumb } from './ui';

const slugify = s => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/**
 * Config-driven CRUD screen.
 * fields: [{ name, label, type: 'text'|'textarea'|'number'|'switch'|'image'|'rating'|'icon', required, help, col, slugFrom }]
 * columns: [{ label, render(item) }]
 */
export default function ResourceManager({ endpoint, title, subtitle, singular, fields, columns, defaults, sortHint }) {
  const { request } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);   // null | {} (new) | item
  const [form, setForm] = useState(defaults);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const slugTouched = useRef(false);
  const hasImage = fields.some(f => f.type === 'image');

  const [modalRef, showModal, hideModal] = useBootstrapModal(() => setEditing(null));

  const load = useCallback(() => {
    setError('');
    request(endpoint).then(setItems).catch(e => setError(e.message));
  }, [request, endpoint]);
  useEffect(load, [load]);

  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview); }, [preview]);

  const open = item => {
    setEditing(item || {});
    setForm(item ? { ...defaults, ...item } : { ...defaults, order: (items?.length || 0) });
    setFile(null); setPreview(item?.image ? mediaUrl(item.image) : ''); setRemoveImage(false); setErrors({});
    slugTouched.current = !!item;
    showModal();
  };

  const set = (k, v) => {
    setForm(f => {
      const next = { ...f, [k]: v };
      const slugField = fields.find(x => x.slugFrom === k);
      if (slugField && !slugTouched.current) next[slugField.name] = slugify(v);
      return next;
    });
    if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
  };

  const onFile = f => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { toast('Please choose an image file.', 'error'); return; }
    setFile(f); setPreview(URL.createObjectURL(f)); setRemoveImage(false);
  };

  const save = async e => {
    e.preventDefault();
    const errs = {};
    fields.forEach(f => { if (f.required && !String(form[f.name] ?? '').trim()) errs[f.name] = `${f.label} is required.`; });
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    const data = Object.fromEntries(fields.filter(f => f.type !== 'image').map(f => [f.name, form[f.name]]));
    if (removeImage) data.removeImage = true;
    const fd = new FormData();
    fd.append('data', JSON.stringify(data));
    if (file) fd.append('image', file);
    const isNew = !editing?._id;
    try {
      await request(isNew ? endpoint : `${endpoint}/${editing._id}`, { method: isNew ? 'POST' : 'PUT', form: fd });
      toast(`${singular} ${isNew ? 'added' : 'saved'}.`);
      hideModal();
      load();
    } catch (err) {
      setErrors(err.errors || {});
      toast(err.message, 'error');
    } finally { setSaving(false); }
  };

  const toggle = async item => {
    try {
      await request(`${endpoint}/${item._id}`, { method: 'PUT', body: { active: !item.active } });
      setItems(list => list.map(x => (x._id === item._id ? { ...x, active: !item.active } : x)));
    } catch (e) { toast(e.message, 'error'); }
  };

  const remove = async item => {
    if (!window.confirm(`Delete this ${singular.toLowerCase()}? This cannot be undone.`)) return;
    try {
      await request(`${endpoint}/${item._id}`, { method: 'DELETE' });
      toast(`${singular} deleted.`);
      load();
    } catch (e) { toast(e.message, 'error'); }
  };

  const renderField = f => {
    const id = `rf-${f.name}`;
    const invalid = errors[f.name] ? ' is-invalid' : '';
    let control;
    switch (f.type) {
      case 'textarea':
        control = <textarea id={id} className={`form-control${invalid}`} rows={f.rows || 3} value={form[f.name] ?? ''} onChange={e => set(f.name, e.target.value)} />; break;
      case 'number':
        control = <input id={id} type="number" className={`form-control${invalid}`} value={form[f.name] ?? 0} onChange={e => set(f.name, e.target.value === '' ? '' : Number(e.target.value))} />; break;
      case 'switch':
        control = <Switch id={id} checked={form[f.name]} onChange={v => set(f.name, v)} label={f.switchLabel} />; break;
      case 'rating':
        control = (
          <select id={id} className="form-select" value={form[f.name] ?? 5} onChange={e => set(f.name, Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)}{'☆'.repeat(5 - n)} ({n})</option>)}
          </select>
        ); break;
      case 'icon':
        control = (
          <div className="input-group">
            <span className="input-group-text"><i className={`bi ${form[f.name] || 'bi-question'}`} /></span>
            <input id={id} className={`form-control${invalid}`} value={form[f.name] ?? ''} onChange={e => set(f.name, e.target.value.trim())} placeholder="bi-flower1" />
          </div>
        ); break;
      case 'image':
        control = (
          <div className="adm-image-field">
            {preview && !removeImage
              ? <img src={preview} alt="" />
              : <div className="adm-image-empty"><i className="bi bi-image" /></div>}
            <div className="d-flex flex-wrap gap-2">
              <label className="btn btn-sm btn-outline-dark mb-0">
                <i className="bi bi-upload" /> {preview && !removeImage ? 'Replace' : 'Upload'}
                <input type="file" accept="image/*" hidden onChange={e => { onFile(e.target.files[0]); e.target.value = ''; }} />
              </label>
              {preview && !removeImage && (
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => { setFile(null); setRemoveImage(true); }}>Remove</button>
              )}
            </div>
          </div>
        ); break;
      default:
        control = (
          <input id={id} className={`form-control${invalid}`} value={form[f.name] ?? ''}
                 onChange={e => { if (fields.some(x => x.slugFrom && x.name === f.name)) slugTouched.current = true; set(f.name, f.slug ? slugify(e.target.value) : e.target.value); }}
                 placeholder={f.placeholder} />
        );
    }
    return (
      <div className={f.col || 'col-12'} key={f.name}>
        {f.type !== 'switch' && <label className="form-label" htmlFor={id}>{f.label} {f.required && <span className="req">*</span>}</label>}
        {control}
        {errors[f.name] && <div className="invalid-feedback d-block">{errors[f.name]}</div>}
        {f.help && !errors[f.name] && <div className="form-text">{f.help}</div>}
      </div>
    );
  };

  return (
    <>
      <PageHeader title={title} subtitle={subtitle}>
        <button type="button" className="btn btn-dark" onClick={() => open(null)}><i className="bi bi-plus-lg" /> Add {singular.toLowerCase()}</button>
      </PageHeader>

      <ErrorBox message={error} onRetry={load} />
      {!items ? <Loading /> : items.length === 0 ? <Empty>No {title.toLowerCase()} yet.</Empty> : (
        <div className="adm-card p-0">
          <div className="table-responsive">
            <table className="table adm-table align-middle mb-0">
              <thead>
                <tr>
                  {hasImage && <th style={{ width: 72 }} />}
                  {columns.map(c => <th key={c.label}>{c.label}</th>)}
                  <th>Order</th><th>Live</th><th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item._id}>
                    {hasImage && <td><Thumb src={item.image} size={56} /></td>}
                    {columns.map(c => <td key={c.label}>{c.render(item)}</td>)}
                    <td>{item.order}</td>
                    <td><div className="d-flex align-items-center gap-2"><Switch id={`t-${item._id}`} checked={item.active} onChange={() => toggle(item)} /><ActiveBadge active={item.active} /></div></td>
                    <td className="text-end text-nowrap">
                      <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => open(item)}><i className="bi bi-pencil" /> Edit</button>{' '}
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(item)} aria-label="Delete"><i className="bi bi-trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {sortHint && <p className="small text-muted mt-2"><i className="bi bi-info-circle" /> {sortHint}</p>}

      <div className="modal fade" tabIndex={-1} ref={modalRef} aria-hidden="true">
        <div className="modal-dialog modal-lg modal-dialog-scrollable modal-fullscreen-sm-down">
          <form className="modal-content" onSubmit={save} noValidate>
            <div className="modal-header">
              <h5 className="modal-title">{editing?._id ? `Edit ${singular.toLowerCase()}` : `Add ${singular.toLowerCase()}`}</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" />
            </div>
            <div className="modal-body">
              {editing && <div className="row g-3">{fields.map(renderField)}</div>}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-light" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" className="btn btn-dark" disabled={saving}>
                {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : 'Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
