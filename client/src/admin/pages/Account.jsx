import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../components/ui';

export default function Account() {
  const { admin, setAdmin, request } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: admin?.name || '', email: admin?.email || '', currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: undefined })); };

  const save = async e => {
    e.preventDefault();
    const errs = {};
    if (!form.currentPassword) errs.currentPassword = 'Enter your current password to save changes.';
    if (form.newPassword && form.newPassword.length < 8) errs.newPassword = 'At least 8 characters.';
    if (form.newPassword !== form.confirm) errs.confirm = 'Passwords do not match.';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      const me = await request('/account', { method: 'PUT', body: { name: form.name, email: form.email, currentPassword: form.currentPassword, newPassword: form.newPassword || undefined } });
      setAdmin(me);
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirm: '' }));
      toast('Account updated.');
    } catch (err) { setErrors(err.errors || {}); toast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  const input = (k, label, type = 'text', auto) => (
    <div className="mb-3">
      <label className="form-label" htmlFor={`acc-${k}`}>{label}</label>
      <input id={`acc-${k}`} type={type} autoComplete={auto} className={`form-control${errors[k] ? ' is-invalid' : ''}`} value={form[k]} onChange={e => set(k, e.target.value)} />
      {errors[k] && <div className="invalid-feedback">{errors[k]}</div>}
    </div>
  );

  return (
    <>
      <PageHeader title="My account" subtitle="Change your name, login email or password." />
      <form className="adm-card" style={{ maxWidth: 560 }} onSubmit={save} noValidate>
        {input('name', 'Name', 'text', 'name')}
        {input('email', 'Login email', 'email', 'username')}
        <hr />
        {input('newPassword', 'New password (leave blank to keep current)', 'password', 'new-password')}
        {input('confirm', 'Confirm new password', 'password', 'new-password')}
        <hr />
        {input('currentPassword', 'Current password', 'password', 'current-password')}
        <button type="submit" className="btn btn-dark" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
      </form>
    </>
  );
}
