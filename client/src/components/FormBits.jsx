/* Small form helpers that reproduce the original Bootstrap validation markup */

export const cx = (...c) => c.filter(Boolean).join(' ');

export function FieldError({ message }) {
  return (
    <div className="invalid-feedback" style={{ display: message ? 'block' : 'none' }}>
      {message}
    </div>
  );
}

/** Input group with a "+91" prefix that turns red when the field is invalid */
export function PhoneGroup({ error, children }) {
  return (
    <>
      <div className={cx('input-group', error && 'is-invalid-group')}>
        <span className="input-group-text">+91</span>
        {children}
      </div>
      <FieldError message={error} />
    </>
  );
}

export function SubmitButton({ busy, busyLabel = 'Submitting…', className, children, ...rest }) {
  return (
    <button type="submit" className={className} disabled={busy} {...rest}>
      {busy
        ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />{busyLabel}</>
        : children}
    </button>
  );
}
