import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import AuthShell from '../components/AuthShell';
import CodeInput from '../components/CodeInput';
import { useCountdown } from '../useCountdown';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const email = location.state?.email || sessionStorage.getItem('pendingEmail') || '';

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [seconds, startCountdown] = useCountdown(60); // a code was just sent, so start at 60

  if (user) return <Navigate to="/" replace />;
  if (!email) return <Navigate to="/register" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const res = await api.post('/auth/verify-email', { email, code }, { auth: false });
      sessionStorage.removeItem('pendingEmail');
      login(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError('');
    setInfo('');
    setSending(true);
    try {
      await api.post('/auth/resend-code', { email }, { auth: false });
      setInfo('A new code has been sent.');
      startCountdown(60);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const resendLabel = sending ? 'Sending' : seconds > 0 ? `Resend in ${seconds}s` : 'Resend code';

  return (
    <AuthShell
      title="Verify your email"
      subtitle={`We sent a 6 digit code to ${email}.`}
      note="The code expires in 10 minutes. Check your spam folder if you do not see it."
    >
      <form onSubmit={onSubmit} className="form">
        <CodeInput value={code} onChange={setCode} />
        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-info">{info}</div>}
        <button className="btn" type="submit" disabled={busy || code.length !== 6}>
          {busy ? (
            <>
              <span className="spinner" /> Please wait
            </>
          ) : (
            'Verify'
          )}
        </button>
        <button className="btn btn-ghost" type="button" onClick={resend} disabled={sending || seconds > 0}>
          {resendLabel}
        </button>
      </form>
      <p className="switch">
        <Link to="/register">Use a different email</Link>
      </p>
    </AuthShell>
  );
}
