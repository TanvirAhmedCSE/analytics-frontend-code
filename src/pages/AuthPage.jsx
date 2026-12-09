import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import AuthShell from '../components/AuthShell';

export default function AuthPage({ mode }) {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  if (user) return <Navigate to="/" replace />;

  function goVerify(email) {
    sessionStorage.setItem('pendingEmail', email); // so the verify page survives a refresh
    navigate('/verify-email', { state: { email } });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const email = form.email.trim();
    try {
      if (isRegister) {
        const res = await api.post(
          '/auth/register',
          { name: form.name.trim(), email, password: form.password },
          { auth: false },
        );
        goVerify(res.email || email);
      } else {
        const res = await api.post('/auth/login', { email, password: form.password }, { auth: false });
        login(res.token, res.user);
        navigate('/');
      }
    } catch (err) {
      if (!isRegister && err.code === 'EMAIL_NOT_VERIFIED') {
        try {
          await api.post('/auth/resend-code', { email }, { auth: false });
        } catch {
          /* ignore */
        }
        goVerify(email);
        return;
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title={isRegister ? 'Create your account' : 'Welcome back'}
      subtitle={isRegister ? 'Sign up to start exploring your data.' : 'Log in to see your dashboards.'}
    >
      <form onSubmit={onSubmit} className="form">
        {isRegister && (
          <label className="field">
            <span>Name</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
        )}
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            required
            minLength={6}
            maxLength={72}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        {!isRegister && (
          <Link to="/forgot-password" className="link-right">
            Forgot password?
          </Link>
        )}
        {error && <div className="alert alert-error">{error}</div>}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? (
            <>
              <span className="spinner" /> Please wait
            </>
          ) : isRegister ? (
            'Create account'
          ) : (
            'Log in'
          )}
        </button>
      </form>
      <p className="switch">
        {isRegister ? (
          <>
            Already have an account? <Link to="/login">Log in</Link>
          </>
        ) : (
          <>
            New here? <Link to="/register">Create an account</Link>
          </>
        )}
      </p>
    </AuthShell>
  );
}
