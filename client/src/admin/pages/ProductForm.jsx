import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useToast } from '../../context/ToastContext';
import { mediaUrl } from '../../api/client';
import { adminUrl } from '../config';
import { ErrorBox, Loading, PageHeader, Switch } from '../components/ui';

const EMPTY = {
  code: '', name: '', category: '', collections: [], popularity: 50, addedAt: new Date().toISOString().slice(0, 10),
  shortDesc: '', description: '', composition: '', gsm: '', width: '', weave: '', finish: '', moq: '',
  colours: [], patterns: '', applications: '', specs: [], active: true
};

const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Doc from the API -> form state */
function toForm(p) {
  return {
    ...EMPTY,
    ...p,
    category: p.category?._id || p.category || '',
    collections: (p.collections || []).map(String),
    addedAt: p.addedAt ? new Date(p.addedAt).toISOString().slice(0, 10) : EMPTY.addedAt,
    patterns: (p.patterns || []).join(', '),
    applications: (p.applications || []).join(', '),
    colours: (p.colours || []).map(c => ({ name: c.name, hex: c.hex, image: c.image ?? '' })),
    specs: p.specs || []
  };
}

function Field({ label, req, help, error, children, className = 'col-md-6' }) {
  return (
    <div className={className}>
      <label className="form-label">{label} {req && <span className="req">*</span>}</label>
      {children}
      {error && <div className="invalid-feedback d-block">{error}</div>}
      {help && !error && <div className="form-text">{help}</div>}
    </div>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const isNew = !id;
  const { request } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const fileInput = useRef(null);

  const [form, setForm] = useState(EMPTY);
  const [images, setImages] = useState([]);      // [{ key, path } | { key, file, url }]
  const [cats, setCats] = useState([]);
  const [cols, setCols] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [codeTouched, setCodeTouched] = useState(!isNew);

  useEffect(() => {
    let alive = true;
    Promise.all([request('/categories'), request('/collections'), isNew ? null : request(`/products/${id}`)])
      .then(([c, k, p]) => {
        if (!alive) return;
        setCats(c); setCols(k);
        if (p) {
          setForm(toForm(p));
          setImages(p.images.map(path => ({ key: path, path })));
        } else if (c[0]) setForm(f => ({ ...f, category: c[0]._id }));
      })
      .catch(e => alive && setLoadError(e.message))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [id, isNew, request]);

  // Free preview URLs
  useEffect(() => () => images.forEach(i => i.url && URL.revokeObjectURL(i.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
  };
  const onName = v => { set('name', v); if (!codeTouched) set('code', slugify(v).slice(0, 40)); };

  /* ---- images ---- */
  const addFiles = files => {
    const list = [...files].filter(f => f.type.startsWith('image/'));
    if (list.length !== files.length) toast('Only image files can be added.', 'error');
    setImages(imgs => [...imgs, ...list.map((file, i) => ({ key: `n-${Date.now()}-${i}-${file.name}`, file, url: URL.createObjectURL(file) }))]);
  };
  const moveImage = (i, d) => setImages(imgs => {
    const j = i + d; if (j < 0 || j >= imgs.length) return imgs;
    const copy = [...imgs]; [copy[i], copy[j]] = [copy[j], copy[i]]; return copy;
  });
  const removeImage = i => setImages(imgs => {
    const img = imgs[i]; if (img.url) URL.revokeObjectURL(img.url);
    return imgs.filter((_, k) => k !== i);
  });

  /* ---- repeaters ---- */
  const setRow = (key, i, patch) => set(key, form[key].map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const addRow = (key, row) => set(key, [...form[key], row]);
  const delRow = (key, i) => set(key, form[key].filter((_, k) => k !== i));

  const imageOptions = useMemo(() => images.map((_, i) => ({ value: i, label: i === 0 ? 'Image 1 (main)' : `Image ${i + 1}` })), [images]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.code.trim()) e.code = 'Code is required.';
    else if (!/^[a-z0-9-]+$/.test(form.code)) e.code = 'Use lowercase letters, numbers and dashes only.';
    if (!form.category) e.category = 'Please choose a category.';
    if (form.gsm !== '' && (Number.isNaN(Number(form.gsm)) || Number(form.gsm) < 0)) e.gsm = 'Enter a valid number.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const onSubmit = async ev => {
    ev.preventDefault();
    if (!validate()) { toast('Please fix the highlighted fields.', 'error'); return; }
    setSaving(true);
    const newFiles = images.filter(i => i.file);
    const payload = {
      ...form,
      gsm: form.gsm === '' ? 0 : Number(form.gsm),
      popularity: Number(form.popularity),
      colours: form.colours.map(c => ({ ...c, image: c.image === '' ? null : Number(c.image) })),
      imageOrder: images.map(i => (i.file ? `new:${newFiles.indexOf(i)}` : i.path))
    };
    delete payload._id; delete payload.images; delete payload.createdAt; delete payload.updatedAt; delete payload.__v;
    const fd = new FormData();
    fd.append('data', JSON.stringify(payload));
    newFiles.forEach(i => fd.append('images', i.file));
    try {
      const saved = await request(isNew ? '/products' : `/products/${id}`, { method: isNew ? 'POST' : 'PUT', form: fd });
      toast(isNew ? 'Product created.' : 'Product saved.');
      if (isNew) navigate(adminUrl(`products/${saved._id}`), { replace: true });
      else { setForm(toForm(saved)); setImages(saved.images.map(path => ({ key: path, path }))); }
    } catch (e) {
      setErrors(e.errors || {});
      toast(e.message, 'error');
    } finally { setSaving(false); }
  };

  if (loading) return <Loading />;
  if (loadError) return <ErrorBox message={loadError} />;
  if (!cats.length) {
    return <ErrorBox message="Create at least one category before adding products." />;
  }

  const inp = (k, props = {}) => (
    <input className={`form-control${errors[k] ? ' is-invalid' : ''}`} value={form[k]} onChange={e => set(k, e.target.value)} {...props} />
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <PageHeader title={isNew ? 'Add product' : `Edit: ${form.name || 'product'}`} subtitle={isNew ? 'Create a new fabric for the catalogue.' : `Code: ${form.code}`}>
        <Link to={adminUrl('products')} className="btn btn-light"><i className="bi bi-arrow-left" /> Back</Link>
        {!isNew && <a href={`/products/${form.code}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline-dark"><i className="bi bi-eye" /> View</a>}
        <button type="submit" className="btn btn-dark" disabled={saving}>
          {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : <><i className="bi bi-check2" /> Save</>}
        </button>
      </PageHeader>

      <div className="row g-3">
        <div className="col-xl-8">
          <div className="adm-card mb-3">
            <h2 className="adm-card-title">Basic details</h2>
            <div className="row g-3">
              <Field label="Product name" req error={errors.name} className="col-md-8">
                {inp('name', { onChange: e => onName(e.target.value), placeholder: 'e.g. Premium Combed Cotton Poplin' })}
              </Field>
              <Field label="Code / URL" req error={errors.code} help={`/products/${form.code || 'code'}`} className="col-md-4">
                {inp('code', { onChange: e => { setCodeTouched(true); set('code', slugify(e.target.value)); }, placeholder: 'cot-003' })}
              </Field>
              <Field label="Short description" help="One line shown on product cards." className="col-12">
                {inp('shortDesc', { maxLength: 200 })}
              </Field>
              <Field label="Full description" className="col-12">
                <textarea className="form-control" rows={4} value={form.description} onChange={e => set('description', e.target.value)} />
              </Field>
            </div>
          </div>

          <div className="adm-card mb-3">
            <h2 className="adm-card-title">Specifications</h2>
            <div className="row g-3">
              <Field label="Composition">{inp('composition', { placeholder: '100% Combed Cotton' })}</Field>
              <Field label="GSM" error={errors.gsm} className="col-md-3">{inp('gsm', { type: 'number', min: 0 })}</Field>
              <Field label="Width" className="col-md-3">{inp('width', { placeholder: '58" (147 cm)' })}</Field>
              <Field label="Weave / Construction">{inp('weave')}</Field>
              <Field label="Finish">{inp('finish')}</Field>
              <Field label="Minimum order (MOQ)" help='Include "kg" for fabrics sold by weight.'>{inp('moq', { placeholder: '500 metres per colour' })}</Field>
              <Field label="Patterns & textures" help="Comma separated">{inp('patterns', { placeholder: 'Solid, Fine Stripe' })}</Field>
              <Field label="Applications / uses" help="Comma separated" className="col-12">{inp('applications', { placeholder: 'Formal shirts, Uniforms, Kurtas' })}</Field>
            </div>

            <h3 className="adm-sub mt-4">Extra specifications</h3>
            {form.specs.map((s, i) => (
              <div className="row g-2 mb-2" key={i}>
                <div className="col-5"><input className="form-control" placeholder="Label (e.g. Count)" value={s.key} onChange={e => setRow('specs', i, { key: e.target.value })} /></div>
                <div className="col-6"><input className="form-control" placeholder="Value (e.g. 60s × 60s)" value={s.value} onChange={e => setRow('specs', i, { value: e.target.value })} /></div>
                <div className="col-1"><button type="button" className="btn btn-outline-danger w-100" onClick={() => delRow('specs', i)} aria-label="Remove spec"><i className="bi bi-x-lg" /></button></div>
              </div>
            ))}
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => addRow('specs', { key: '', value: '' })}><i className="bi bi-plus" /> Add specification</button>
          </div>

          <div className="adm-card mb-3">
            <h2 className="adm-card-title">Colours</h2>
            <p className="small text-muted">Optionally link a colour to a gallery image — clicking the swatch on the website shows that image.</p>
            {form.colours.map((c, i) => (
              <div className="row g-2 mb-2 align-items-center" key={i}>
                <div className="col-auto"><input type="color" className="form-control form-control-color" value={/^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : '#cccccc'} onChange={e => setRow('colours', i, { hex: e.target.value })} aria-label="Colour" /></div>
                <div className="col"><input className="form-control" placeholder="Colour name" value={c.name} onChange={e => setRow('colours', i, { name: e.target.value })} /></div>
                <div className="col-4">
                  <select className="form-select" value={c.image} onChange={e => setRow('colours', i, { image: e.target.value })} aria-label="Linked image">
                    <option value="">No linked image</option>
                    {imageOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div className="col-auto"><button type="button" className="btn btn-outline-danger" onClick={() => delRow('colours', i)} aria-label="Remove colour"><i className="bi bi-x-lg" /></button></div>
              </div>
            ))}
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => addRow('colours', { name: '', hex: '#c8a96a', image: '' })}><i className="bi bi-plus" /> Add colour</button>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="adm-card mb-3">
            <h2 className="adm-card-title">Visibility</h2>
            <Switch id="pActive" checked={form.active} onChange={v => set('active', v)} label={form.active ? 'Live on website' : 'Hidden from website'} />
          </div>

          <div className="adm-card mb-3">
            <h2 className="adm-card-title">Organisation</h2>
            <Field label="Category" req error={errors.category} className="mb-3">
              <select className={`form-select${errors.category ? ' is-invalid' : ''}`} value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">Choose…</option>
                {cats.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </Field>
            <label className="form-label">Collections</label>
            <div className="mb-3">
              {cols.map(c => (
                <div className="form-check" key={c._id}>
                  <input className="form-check-input" type="checkbox" id={`col-${c._id}`} checked={form.collections.includes(c._id)}
                         onChange={e => set('collections', e.target.checked ? [...form.collections, c._id] : form.collections.filter(x => x !== c._id))} />
                  <label className="form-check-label" htmlFor={`col-${c._id}`}>{c.name}</label>
                </div>
              ))}
            </div>
            <div className="row g-2">
              <Field label="Popularity (0–100)" help="Higher = shown first" className="col-6">{inp('popularity', { type: 'number', min: 0, max: 100 })}</Field>
              <Field label="Date added" help="Used for “Newest”" className="col-6">{inp('addedAt', { type: 'date' })}</Field>
            </div>
          </div>

          <div className="adm-card mb-3">
            <h2 className="adm-card-title">Images</h2>
            <p className="small text-muted">The first image is the main thumbnail. JPG, PNG or WEBP, square 900×900 px works best.</p>
            <div className="adm-gallery">
              {images.map((img, i) => (
                <div className="adm-gallery-item" key={img.key}>
                  <img src={img.url || mediaUrl(img.path)} alt={`Image ${i + 1}`} />
                  {i === 0 && <span className="adm-main-tag">Main</span>}
                  {img.file && <span className="adm-new-tag">New</span>}
                  <div className="adm-gallery-actions">
                    <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} aria-label="Move left"><i className="bi bi-chevron-left" /></button>
                    <button type="button" onClick={() => removeImage(i)} aria-label="Remove image"><i className="bi bi-trash" /></button>
                    <button type="button" onClick={() => moveImage(i, 1)} disabled={i === images.length - 1} aria-label="Move right"><i className="bi bi-chevron-right" /></button>
                  </div>
                </div>
              ))}
              <button type="button" className="adm-gallery-add" onClick={() => fileInput.current?.click()}>
                <i className="bi bi-cloud-arrow-up" /><span>Add images</span>
              </button>
            </div>
            <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={e => { addFiles(e.target.files); e.target.value = ''; }} />
          </div>
        </div>
      </div>
    </form>
  );
}
