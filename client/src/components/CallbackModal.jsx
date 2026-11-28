import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import useBootstrapModal from '../hooks/useBootstrapModal';
import useForm from '../hooks/useForm';
import { useSite } from '../context/SiteContext';
import { useToast } from '../context/ToastContext';
import { phoneOnly } from '../utils/validation';
import { submitForm } from '../utils/submit';
import { cx, FieldError, PhoneGroup, SubmitButton } from './FormBits';

const RULES = { phone: 'required mobile', name: 'name' };
const EMPTY = { phone: '', name: '', preferredTime: 'Anytime' };
const TIMES = ['Anytime', 'Morning (10 AM – 1 PM)', 'Afternoon (1 PM – 4 PM)', 'Evening (4 PM – 7 PM)'];

/** "Request To Call Back" modal. Opened through EnquiryContext.openCallback(productId?). */
const CallbackModal = forwardRef(function CallbackModal(_, ref) {
  const { getProductThumb } = useSite();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [success, setSuccess] = useState(null);
  const [busy, setBusy] = useState(false);
  const { values, errors, field, validateAll, applyServerErrors, reset, formRef } = useForm(EMPTY, RULES);
  const closeBtn = useRef(null);
  const [modalRef, show] = useBootstrapModal(() => { reset(); setSuccess(null); });

  useImperativeHandle(ref, () => ({
    open(p) {
      setProduct(p || null);
      setSuccess(null);
      reset();
      show();
    }
  }));

  useEffect(() => { if (success) closeBtn.current?.focus(); }, [success]);

  const onSubmit = async e => {
    e.preventDefault();
    if (!validateAll()) return;
    setBusy(true);
    try {
      const res = await submitForm('callback', { ...values, productCode: product?.id || '' });
      const digits = values.phone.replace(/\D/g, '').slice(-10);
      setSuccess({ ref: res.ref, number: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` });
    } catch (err) {
      if (!applyServerErrors(err.errors)) toast(err.message, 'error');
    } finally { setBusy(false); }
  };

  const mobile = field('phone', { transform: phoneOnly });
  const name = field('name');

  return (
    <div className="modal fade app-modal" id="callbackModal" tabIndex={-1} aria-labelledby="callbackModalTitle" aria-hidden="true" ref={modalRef}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <div>
              <span className="eyebrow">We&apos;ll call you</span>
              <h5 className="modal-title" id="callbackModalTitle">Request To Call Back</h5>
            </div>
            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" />
          </div>
          <div className="modal-body">
            <form ref={formRef} noValidate onSubmit={onSubmit} className={success ? 'd-none' : ''}>
              {product && (
                <div className="callback-product">
                  <img src={getProductThumb(product)} alt={product.name} />
                  <div><small>Regarding</small><strong>{product.name}</strong></div>
                </div>
              )}
              <p className="text-muted small mb-3">Leave your number and a fabric specialist will call you back within 30 minutes during business hours.</p>
              <div className="mb-3">
                <label className="form-label" htmlFor="cbMobile">Mobile Number <span className="req">*</span></label>
                <PhoneGroup error={errors.phone}>
                  <input type="tel" id="cbMobile" autoComplete="tel" inputMode="tel" placeholder="98765 43210" {...mobile} className={cx('form-control', mobile.className)} />
                </PhoneGroup>
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="cbName">Name <span className="text-muted">(optional)</span></label>
                <input type="text" id="cbName" autoComplete="name" placeholder="Your name" {...name} className={cx('form-control', name.className)} />
                <FieldError message={errors.name} />
              </div>
              <div className="mb-4">
                <label className="form-label" htmlFor="cbTime">Preferred Time <span className="text-muted">(optional)</span></label>
                <select id="cbTime" {...field('preferredTime')} className="form-select">
                  {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <SubmitButton busy={busy} busyLabel="Requesting…" className="btn btn-gold btn-lg w-100">
                <i className="bi bi-telephone-outbound" /> Request a Callback
              </SubmitButton>
            </form>
            {success && (
              <div className="form-success" role="status">
                <div className="success-icon"><i className="bi bi-telephone-check" /></div>
                <h4>Callback requested!</h4>
                <p>We&apos;ll call you on <strong>{success.number}</strong> shortly.</p>
                {/* <p className="ref">Reference No: <strong>{success.ref}</strong></p> */}
                <button type="button" className="btn btn-dark" data-bs-dismiss="modal" ref={closeBtn}>Close</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default CallbackModal;
