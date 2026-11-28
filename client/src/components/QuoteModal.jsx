import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import useBootstrapModal from '../hooks/useBootstrapModal';
import useForm from '../hooks/useForm';
import { useToast } from '../context/ToastContext';
import { useSite } from '../context/SiteContext';
import { phoneOnly } from '../utils/validation';
import { submitForm, unitForMoq } from '../utils/submit';
import { cx, FieldError, PhoneGroup, SubmitButton } from './FormBits';

const RULES = {
  name: 'required name',
  company: 'required',
  email: 'required email',
  phone: 'required mobile',
  quantity: 'required quantity'
};
const EMPTY = { name: '', company: '', email: '', phone: '', quantity: '', unit: 'metres', colour: 'Any / Assorted', message: '' };

/** "Get a Price / Quote" modal. Opened through EnquiryContext.openQuote(productId). */
const QuoteModal = forwardRef(function QuoteModal(_, ref) {
  const toast = useToast();
  const { getCategoryName, getProductThumb } = useSite();
  const [product, setProduct] = useState(null);
  const [success, setSuccess] = useState(null);
  const [busy, setBusy] = useState(false);
  const { values, errors, field, validateAll, applyServerErrors, reset, formRef } = useForm(EMPTY, RULES);
  const doneBtn = useRef(null);

  const [modalRef, show] = useBootstrapModal(() => { reset(); setSuccess(null); });

  useImperativeHandle(ref, () => ({
    open(p) {
      setProduct(p);
      setSuccess(null);
      reset({ ...EMPTY, unit: unitForMoq(p.moq) });
      show();
    }
  }));

  useEffect(() => { if (success) doneBtn.current?.focus(); }, [success]);

  const onSubmit = async e => {
    e.preventDefault();
    if (!validateAll()) { toast('Please correct the highlighted fields.', 'error'); return; }
    setBusy(true);
    try {
      const res = await submitForm('quote', { ...values, productCode: product.id });
      setSuccess({ ref: res.ref, name: values.name.trim(), product: res.productName || product.name });
    } catch (err) {
      if (!applyServerErrors(err.errors)) toast(err.message, 'error');
      else toast('Please correct the highlighted fields.', 'error');
    } finally { setBusy(false); }
  };

  const f = name => field(name);
  const mobile = field('phone', { transform: phoneOnly });

  return (
    <div className="modal fade app-modal" id="quoteModal" tabIndex={-1} aria-labelledby="quoteModalTitle" aria-hidden="true" ref={modalRef}>
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down">
        <div className="modal-content">
          <div className="modal-header">
            <div>
              <span className="eyebrow">Price Enquiry</span>
              <h5 className="modal-title" id="quoteModalTitle">Get a Price / Quote</h5>
            </div>
            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" />
          </div>
          <div className="modal-body">
            {product && !success && (
              <div className="quote-product">
                <img src={getProductThumb(product)} alt={product.name} />
                <div>
                  <span className="badge-cat">{getCategoryName(product.category)}</span>
                  <h6>{product.name}</h6>
                  <ul className="quote-specs">
                    <li><span>Composition</span>{product.composition}</li>
                    <li><span>GSM</span>{product.gsm}</li>
                    <li><span>Width</span>{product.width}</li>
                    <li><span>MOQ</span>{product.moq}</li>
                  </ul>
                </div>
              </div>
            )}

            <form ref={formRef} noValidate onSubmit={onSubmit} className={success ? 'd-none' : ''}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="qName">Full Name <span className="req">*</span></label>
                  <input type="text" id="qName" autoComplete="name" placeholder="e.g. Rahul Mehta" {...f('name')} className={cx('form-control', f('name').className)} />
                  <FieldError message={errors.name} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="qCompany">Company Name <span className="req">*</span></label>
                  <input type="text" id="qCompany" autoComplete="organization" placeholder="e.g. Mehta Garments Pvt Ltd" {...f('company')} className={cx('form-control', f('company').className)} />
                  <FieldError message={errors.company} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="qEmail">Email Address <span className="req">*</span></label>
                  <input type="email" id="qEmail" autoComplete="email" placeholder="you@company.com" {...f('email')} className={cx('form-control', f('email').className)} />
                  <FieldError message={errors.email} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="qMobile">Mobile Number <span className="req">*</span></label>
                  <PhoneGroup error={errors.phone}>
                    <input type="tel" id="qMobile" autoComplete="tel" inputMode="tel" placeholder="98765 43210" {...mobile} className={cx('form-control', mobile.className)} />
                  </PhoneGroup>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="qQty">Required Quantity <span className="req">*</span></label>
                  <div className={cx('input-group', errors.quantity && 'is-invalid-group')}>
                    <input type="number" min="1" id="qQty" inputMode="numeric" placeholder="e.g. 1000" {...f('quantity')} className={cx('form-control', f('quantity').className)} />
                    <select aria-label="Unit" {...f('unit')} className="form-select unit-select">
                      <option value="metres">Metres</option>
                      <option value="kg">Kg</option>
                      <option value="rolls">Rolls</option>
                    </select>
                  </div>
                  <FieldError message={errors.quantity} />
                  {product && <small className="form-text">Minimum order: {product.moq}</small>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="qColour">Preferred Colour</label>
                  <select id="qColour" {...f('colour')} className="form-select">
                    <option value="Any / Assorted">Any / Assorted</option>
                    {product?.colours.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                    <option value="Custom shade">Custom shade (lab-dip)</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="qReq">Additional Requirements</label>
                  <textarea id="qReq" rows={3} placeholder="Shade, finish, delivery location, timeline, sample request…" {...f('message')} className="form-control" />
                </div>
              </div>
              <div className="modal-form-footer">
                <small className="text-muted"><i className="bi bi-shield-lock" /> Your details are only used to send this quote.</small>
                <SubmitButton busy={busy} busyLabel="Sending…" className="btn btn-gold btn-lg">
                  <i className="bi bi-send" /> Submit Request
                </SubmitButton>
              </div>
            </form>

            {success && (
              <div className="form-success" role="status">
                <div className="success-icon"><i className="bi bi-check-lg" /></div>
                <h4>Quote request received!</h4>
                <p>Thank you, <strong>{success.name}</strong>. Our sales team will email a price for{' '}
                  <strong>{success.product}</strong> within 24 working hours.</p>
                {/* <p className="ref">Reference No: <strong>{success.ref}</strong></p> */}
                <button type="button" className="btn btn-dark" data-bs-dismiss="modal" ref={doneBtn}>Done</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default QuoteModal;
