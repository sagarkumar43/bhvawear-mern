import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import { cx, FieldError, PhoneGroup, SubmitButton } from '../components/FormBits';
import { useEnquiry } from '../context/EnquiryContext';
import { useToast } from '../context/ToastContext';
import useForm from '../hooks/useForm';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { asset } from '../data/catalog';
import { useSite } from '../context/SiteContext';
import { phoneOnly } from '../utils/validation';
import { submitForm, unitForMoq } from '../utils/submit';

const RULES = {
  name: 'required name', company: 'required', email: 'required email', phone: 'required mobile',
  productCode: 'required select', quantity: 'required quantity'
};
const MESSAGES = { productCode: 'Please select a fabric.' };
const TIMELINES = ['Flexible', 'Within 1 week', 'Within 2–4 weeks', '1–2 months'];
const EMPTY = {
  name: '', company: '', email: '', phone: '', productCode: '', collectionSlug: '', quantity: '', unit: 'metres',
  city: '', timeline: 'Flexible', message: '', sample: false
};

/** Initial values from ?product=<id> or ?collection=<slug> */
function prefill(params, { getProductById, getCollection }) {
  const v = { ...EMPTY };
  const p = getProductById(params.get('product'));
  const col = getCollection(params.get('collection'));
  if (p) { v.productCode = p.id; v.unit = unitForMoq(p.moq); }
  if (col) {
    v.productCode = 'multiple';
    v.collectionSlug = col.slug;
    v.message = `I am interested in fabrics from your "${col.name}". Please share the price list and available stock.`;
  }
  return v;
}

function Preview({ product: p }) {
  const { getCategoryName, getProductThumb } = useSite();
  if (!p) {
    return (
      <div className="enquiry-preview">
        <div className="preview-empty"><i className="bi bi-grid-3x3-gap" />
          <p>Select a fabric to see its key specifications here.</p>
          <Link to="/products" className="btn btn-outline-dark btn-sm">Browse catalogue</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="enquiry-preview">
      <img src={getProductThumb(p)} alt={p.name} />
      <div className="p-3">
        <span className="badge-cat">{getCategoryName(p.category)}</span>
        <h5 className="mt-2 mb-1">{p.name}</h5>
        <p className="small text-muted mb-2">{p.shortDesc}</p>
        <ul className="quote-specs">
          <li><span>Composition</span>{p.composition}</li>
          <li><span>GSM</span>{p.gsm}</li>
          <li><span>Width</span>{p.width}</li>
          <li><span>MOQ</span>{p.moq}</li>
        </ul>
        <Link to={`/products/${p.id}`} className="small fw-semibold">View full details <i className="bi bi-arrow-right" /></Link>
      </div>
    </div>
  );
}

export default function Enquiry() {
  useDocumentTitle('Get a Quote | BHVA textiles');
  const toast = useToast();
  const { openCallback } = useEnquiry();
  const site = useSite();
  const { CATEGORIES, getProductById, getProductsByCategory } = site;
  const [params] = useSearchParams();
  const { values, setValue, errors, field, validateAll, applyServerErrors, reset, formRef } = useForm(prefill(params, site), RULES, MESSAGES);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(null);
  const successRef = useRef(null);

  // Re-apply prefill if the query string changes while on this page
  const qs = params.toString();
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    reset(prefill(params, site)); setSuccess(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs]);

  useEffect(() => { if (success) successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [success]);

  const selected = getProductById(values.productCode);

  const productField = field('productCode');
  const onProductChange = e => {
    productField.onChange(e);
    const p = getProductById(e.target.value);
    if (p) setValue('unit', unitForMoq(p.moq));
  };

  const onSubmit = async e => {
    e.preventDefault();
    if (!validateAll()) { toast('Please correct the highlighted fields.', 'error'); return; }
    setBusy(true);
    try {
      const res = await submitForm('enquiry', values);
      setSuccess({ ref: res.ref, name: values.name.trim(), product: selected ? selected.name : 'your selected fabrics' });
    } catch (err) {
      applyServerErrors(err.errors);
      toast(err.message, 'error');
    } finally { setBusy(false); }
  };

  const input = (name, extra) => { const f = field(name, extra); return { ...f, className: cx('form-control', f.className) }; };

  return (
    <>
      <PageBanner image={asset('images/collections/featured.jpg')} crumb="Get a Quote" title="Request a Quotation">
        Tell us what you need. We&apos;ll reply with pricing, stock and lead time within 24 working hours.
      </PageBanner>

      <section className="section">
        <div className="container">
          <div className="row g-4 g-lg-5">
            <div className="col-lg-8">
              <div className="form-card">
                <span className="eyebrow">Enquiry Form</span>
                <h2 className="h3 mb-1">Your requirement</h2>
                <p className="text-muted mb-4">Fields marked <span className="req">*</span> are required.</p>

                {!success && (
                  <form ref={formRef} noValidate onSubmit={onSubmit}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="eqName">Customer Name <span className="req">*</span></label>
                        <input type="text" id="eqName" autoComplete="name" placeholder="Your full name" {...input('name')} />
                        <FieldError message={errors.name} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="eqCompany">Company Name <span className="req">*</span></label>
                        <input type="text" id="eqCompany" autoComplete="organization" placeholder="Business / brand name" {...input('company')} />
                        <FieldError message={errors.company} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="eqEmail">Email Address <span className="req">*</span></label>
                        <input type="email" id="eqEmail" autoComplete="email" placeholder="you@company.com" {...input('email')} />
                        <FieldError message={errors.email} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="eqPhone">Contact Number <span className="req">*</span></label>
                        <PhoneGroup error={errors.phone}>
                          <input type="tel" id="eqPhone" autoComplete="tel" inputMode="tel" placeholder="98765 43210" {...input('phone', { transform: phoneOnly })} />
                        </PhoneGroup>
                      </div>
                      <div className="col-md-7">
                        <label className="form-label" htmlFor="eqProduct">Selected Fabric / Product <span className="req">*</span></label>
                        <select id="eqProduct" {...productField} onChange={onProductChange} className={cx('form-select', productField.className)}>
                          <option value="">— Select a fabric —</option>
                          {CATEGORIES.map(c => (
                            <optgroup key={c.slug} label={c.name}>
                              {getProductsByCategory(c.slug).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </optgroup>
                          ))}
                          <option value="multiple">Multiple fabrics / Not sure yet</option>
                        </select>
                        <FieldError message={errors.productCode} />
                      </div>
                      <div className="col-md-5">
                        <label className="form-label" htmlFor="eqQty">Required Quantity <span className="req">*</span></label>
                        <div className={cx('input-group', errors.quantity && 'is-invalid-group')}>
                          <input type="number" min="1" id="eqQty" inputMode="numeric" placeholder="e.g. 2000" {...input('quantity')} />
                          <select aria-label="Unit" {...field('unit')} className="form-select unit-select">
                            <option value="metres">Metres</option>
                            <option value="kg">Kg</option>
                            <option value="rolls">Rolls</option>
                          </select>
                        </div>
                        <FieldError message={errors.quantity} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="eqCity">Delivery City</label>
                        <input type="text" id="eqCity" autoComplete="address-level2" placeholder="e.g. Mumbai" {...input('city')} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="eqTimeline">Required By</label>
                        <select id="eqTimeline" {...field('timeline')} className="form-select">
                          {TIMELINES.map(t => <option key={t}>{t}</option>)}
                        </select>
                      </div>
                      <div className="col-12">
                        <label className="form-label" htmlFor="eqMessage">Message / Additional Requirements</label>
                        <textarea id="eqMessage" rows={4} placeholder="Shade, GSM, finish, print, packing, sample requirement…" {...input('message')} />
                      </div>
                      <div className="col-12">
                        <div className="form-check">
                          <input className="form-check-input" type="checkbox" id="eqSample" checked={values.sample}
                                 onChange={e => setValue('sample', e.target.checked)} />
                          <label className="form-check-label" htmlFor="eqSample">Please send me physical swatches / samples</label>
                        </div>
                      </div>
                      <div className="col-12">
                        <SubmitButton busy={busy} className="btn btn-gold btn-lg"><i className="bi bi-send" /> Submit Enquiry</SubmitButton>
                      </div>
                    </div>
                  </form>
                )}

                {success && (
                  <div className="form-success" role="status" ref={successRef}>
                    <div className="success-icon"><i className="bi bi-check-lg" /></div>
                    <h3>Enquiry submitted successfully!</h3>
                    <p>Thank you, <strong>{success.name}</strong>. Our sales team will send a quotation for{' '}
                      <strong>{success.product}</strong> within 24 working hours.</p>
                    {/* <p className="ref">Reference No: <strong>{success.ref}</strong></p> */}
                    <div className="d-flex justify-content-center flex-wrap gap-2 mt-2">
                      <button type="button" className="btn btn-outline-dark" onClick={() => { reset(EMPTY); setSuccess(null); }}>Submit another enquiry</button>
                      <Link to="/products" className="btn btn-dark">Continue browsing</Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="enquiry-aside">
                <h6 className="text-uppercase small text-muted mb-2">Selected fabric</h6>
                <Preview product={selected} />
                <div className="help-card">
                  <h6>What happens next?</h6>
                  <ol className="steps mt-3 mb-3">
                    <li>We review your requirement and check stock.</li>
                    <li>You receive a quotation by email within 24 hrs.</li>
                    <li>We send swatches / lab-dips for approval.</li>
                    <li>Bulk production &amp; dispatch.</li>
                  </ol>
                  <p className="mb-0 small">Prefer to talk? <a href="#" onClick={e => { e.preventDefault(); openCallback(); }}>Request a callback</a></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
