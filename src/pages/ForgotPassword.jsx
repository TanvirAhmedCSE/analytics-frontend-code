import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import AuthShell from '../components/AuthShell';
import CodeInput from '../components/CodeInput';
import { useCountdown } from '../useCountdown';

const NOTE = 'The code expires in 10 minutes. Check your spam folder if you do not see it.';

// steps: 'email' | 'reset' | 'done'
export default function ForgotPassword() {
  const { user } = useAuth();
  const [step, setStep] = useState('email');
  const [emailInput, setEmailInput] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [seconds, startCountdown] = useCountdown(0);

  // when logged in, the email is the account email and cannot be edited
  const email = user ? user.email : emailInput.trim();

  async function sendCode() {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await api.post('/auth/forgot-password', { email }, { auth: false });
      setInfo('If this email has an account, a 6 digit code has been sent.');
      startCountdown(60);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function onEmailSubmit(e) {
    e.preventDefault();
    if (await sendCode()) setStep('reset');
  }

  async function onResetSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!/^\d{6}$/.test(code)) return setError('Code must be 6 digits');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    if (password !== confirm) return setError('Passwords do not match');

    setBusy(true);
    try {
      await api.post('/auth/reset-password', { email, code, newPassword: password }, { auth: false });
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const backLink = user ? (
    <Link to="/settings">Back to settings</Link>
  ) : (
    <Link to="/login">Back to log in</Link>
  );

  if (step === 'done') {
    return (
      <AuthShell title="Password updated" note={NOTE}>
        <p className="muted">{user ? 'Your password has been changed.' : 'You can now log in with your new password.'}</p>
        <Link className="btn" to={user ? '/settings' : '/login'}>
          {user ? 'Back to settings' : 'Go to log in'}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle={step === 'reset' ? `Enter the code sent to ${email} and choose a new password.` : undefined}
      note={NOTE}
    >
      {step === 'email' ? (
        <form onSubmit={onEmailSubmit} className="form">
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              readOnly={!!user}
              onChange={(e) => setEmailInput(e.target.value)}
            />
          </label>
          {error && <div className="alert alert-error">{error}</div>}
          <button className="btn" type="submit" disabled={busy || !email}>
            {busy ? (
              <>
                <span className="spinner" /> Please wait
              </>
            ) : (
              'Send code'
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={onResetSubmit} className="form">
          <CodeInput value={code} onChange={setCode} />
          <label className="field">
            <span>New password</span>
            <input
              type="password"
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Confirm new password</span>
            <input
              type="password"
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          {error && <div className="alert alert-error">{error}</div>}
          {info && <div className="alert alert-info">{info}</div>}
          <button className="btn" type="submit" disabled={busy}>
            {busy ? (
              <>
                <span className="spinner" /> Please wait
              </>
            ) : (
              'Reset password'
            )}
          </button>
          <button className="btn btn-link" type="button" disabled={busy || seconds > 0} onClick={() => void sendCode()}>
            {seconds > 0 ? `Resend in ${seconds}s` : 'Resend code'}
          </button>
        </form>
      )}
      <p className="switch">{backLink}</p>
    </AuthShell>
  );
}
