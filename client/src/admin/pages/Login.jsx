import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { asset } from '../../data/catalog';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async e => {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
    setBusy(true); setError('');
    try { await login(email.trim(), password); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="adm-login">
      <form className="adm-login-card" onSubmit={onSubmit} noValidate>
        <div className="text-center mb-4">
          <img src={asset('images/icons/bhva-logo.png')} alt="" width="100" height="auto" />
          <h1 className="h4 mt-3 mb-1">Admin Panel</h1>
          <p className="text-muted small mb-0">Sign in to manage the website</p>
        </div>
        {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}
        <div className="mb-3">
          <label className="form-label" htmlFor="admEmail">Email</label>
          <input id="admEmail" type="email" className="form-control" autoComplete="username" autoFocus
                 value={email} onChange={e => setEmail(e.target.value)} placeholder='Enter Email' />
        </div>
        <div className="mb-4">
          <label className="form-label" htmlFor="admPass">Password</label>
          <div className="input-group">
            <input id="admPass" type={show ? 'text' : 'password'} className="form-control" autoComplete="current-password"
                   value={password} onChange={e => setPassword(e.target.value)} placeholder='Enter Password' />
            <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              <i className={`bi ${show ? 'bi-eye-slash' : 'bi-eye'}`} />
            </button>
          </div>
        </div>
        <button type="submit" className="btn btn-dark w-100 btn-lg" disabled={busy}>
          {busy ? <><span className="spinner-border spinner-border-sm me-2" />Signing in…</> : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
