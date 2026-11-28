import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';
import { cx, FieldError, PhoneGroup, SubmitButton } from '../components/FormBits';
import { useEnquiry } from '../context/EnquiryContext';
import useForm from '../hooks/useForm';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { telHref } from '../data/company';
import { useSite } from '../context/SiteContext';
import { asset } from '../data/catalog';
import { phoneOnly } from '../utils/validation';
import { submitForm } from '../utils/submit';

const SUBJECTS = ['Product / Pricing Enquiry', 'Sample / Swatch Request', 'Bulk / Export Order', 'Custom Development', 'Mill Visit', 'Other'];
const RULES = { name: 'required name', email: 'required email', phone: 'required mobile', subject: 'required select', message: 'required minlen10' };
const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  useDocumentTitle('Contact Us | BHVA textiles');
  const { openCallback } = useEnquiry();
  const { company: c, social } = useSite();
  const { values, errors, field, validateAll, applyServerErrors, reset, formRef } = useForm(EMPTY, RULES);
  const [alert, setAlert] = useState(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async e => {
    e.preventDefault();
    setAlert(null);
    if (!validateAll()) { setAlert({ type: 'error' }); return; }
    setBusy(true);
    try {
      const res = await submitForm('contact', values);
      setAlert({ type: 'success', name: values.name.trim(), email: values.email.trim(), ref: res.ref });
      reset();
    } catch (err) {
      applyServerErrors(err.errors);
      setAlert({ type: 'error', message: err.message });
    } finally { setBusy(false); }
  };

  const input = (name, extra) => { const f = field(name, extra); return { ...f, className: cx('form-control', f.className) }; };
  const subject = field('subject');

  return (
    <>
      <PageBanner image={asset('images/banners/about-quality.jpg')} crumb="Contact Us" title="Get in touch">
        Questions about fabrics, samples, pricing or a mill visit? Our team replies within one working day.
      </PageBanner>

      <section className="section-sm">
        <div className="container">
          <div className="row g-3 g-lg-4">
            <Reveal className="col-md-6 col-lg-3">
              <div className="contact-info-card">
                <span className="icon"><i className="bi bi-geo-alt" /></span>
                <div><h6>Our Address</h6><p>{c.address}</p></div>
              </div>
            </Reveal>
            <Reveal className="col-md-6 col-lg-3">
              <div className="contact-info-card">
                <span className="icon"><i className="bi bi-telephone" /></span>
                <div><h6>Phone Number</h6><a href={`tel:${telHref(c.phone)}`}>{c.phone}</a>{c.mobile && <><br /><a href={`tel:${telHref(c.mobile)}`}>{c.mobile}</a></>}</div>
              </div>
            </Reveal>
            <Reveal className="col-md-6 col-lg-3">
              <div className="contact-info-card">
                <span className="icon"><i className="bi bi-envelope" /></span>
                <div><h6>Email Address</h6><a href={`mailto:${c.email}`}>{c.email}</a>{c.exportEmail && <><br /><a href={`mailto:${c.exportEmail}`}>{c.exportEmail}</a></>}</div>
              </div>
            </Reveal>
            <Reveal className="col-md-6 col-lg-3">
              <div className="contact-info-card">
                <span className="icon"><i className="bi bi-clock" /></span>
                <div><h6>Business Hours</h6><p>{c.hours}{c.closedNote && <><br />{c.closedNote}</>}</p></div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section pt-3">
        <div className="container">
          <div className="row g-4 g-lg-5">
            <Reveal className="col-lg-6">
              <div className="form-card">
                <span className="eyebrow">Send a Message</span>
                <h2 className="h3 mb-4">Contact enquiry form</h2>
                <div aria-live="polite">
                  {alert?.type === 'error' && (
                    <div className="alert alert-danger d-flex gap-2 align-items-center" role="alert">
                      <i className="bi bi-exclamation-triangle-fill" /> {alert.message || 'Please fill in all required fields correctly.'}
                    </div>
                  )}
                  {alert?.type === 'success' && (
                    <div className="alert alert-success d-flex gap-2 align-items-start" role="status">
                      <i className="bi bi-check-circle-fill mt-1" />
                      <div><strong>Message sent successfully!</strong><br />
                        Thank you, {alert.name}. We&apos;ll reply to {alert.email} within one working day. Ref: {alert.ref}</div>
                    </div>
                  )}
                </div>
                <form ref={formRef} noValidate onSubmit={onSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="ctName">Name <span className="req">*</span></label>
                      <input type="text" id="ctName" autoComplete="name" placeholder="Your full name" {...input('name')} />
                      <FieldError message={errors.name} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="ctEmail">Email <span className="req">*</span></label>
                      <input type="email" id="ctEmail" autoComplete="email" placeholder="you@company.com" {...input('email')} />
                      <FieldError message={errors.email} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="ctPhone">Phone Number <span className="req">*</span></label>
                      <PhoneGroup error={errors.phone}>
                        <input type="tel" id="ctPhone" autoComplete="tel" inputMode="tel" placeholder="98765 43210" {...input('phone', { transform: phoneOnly })} />
                      </PhoneGroup>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="ctSubject">Subject <span className="req">*</span></label>
                      <select id="ctSubject" {...subject} className={cx('form-select', subject.className)}>
                        <option value="">Select a subject</option>
                        {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.subject} />
                    </div>
                    <div className="col-12">
                      <label className="form-label" htmlFor="ctMessage">Message <span className="req">*</span></label>
                      <textarea id="ctMessage" rows={5} placeholder="How can we help you?" {...input('message')} />
                      <FieldError message={errors.message} />
                    </div>
                    <div className="col-12">
                      <SubmitButton busy={busy} busyLabel="Sending…" className="btn btn-gold btn-lg">
                        <i className="bi bi-send" /> Send Message
                      </SubmitButton>
                    </div>
                  </div>
                </form>
              </div>
            </Reveal>
            <Reveal className="col-lg-6">
              <div className="map-wrap">
                <iframe title="BHVA textiles location on Google Maps"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery || c.address || '')}&output=embed`}
                  loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
              </div>
              <div className="mt-4">
                <h5 className="mb-3">Follow us</h5>
                <div className="social-row">
                  {social.map(s => (
                    <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}><i className={`bi ${s.icon}`} /></a>
                  ))}
                </div>
              </div>
              <div className="help-card">
                <h6>Need a quick price?</h6>
                <p className="mb-2">Use our dedicated enquiry form or request a callback from our sales team.</p>
                <Link to="/enquiry">Get a Quote <i className="bi bi-arrow-right" /></Link>
                <span className="mx-2 opacity-50">|</span>
                <a href="#" onClick={e => { e.preventDefault(); openCallback(); }}>Request a Callback</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
