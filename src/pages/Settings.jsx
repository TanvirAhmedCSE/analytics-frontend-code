import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

// messages look like { kind: 'info' | 'error', text: string }
export default function Settings() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  const nameChanged = name.trim() !== (user?.name ?? '') && name.trim().length >= 2;

  async function saveProfile(e) {
    e.preventDefault();
    setProfileMsg(null);
    setProfileBusy(true);
    try {
      const res = await api.patch('/auth/profile', { name: name.trim() });
      updateUser(res);
      setName(res.name);
      setProfileMsg({ kind: 'info', text: 'Name updated.' });
    } catch (err) {
      setProfileMsg({ kind: 'error', text: err.message });
    } finally {
      setProfileBusy(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setPwMsg(null);
    if (next.length < 6) return setPwMsg({ kind: 'error', text: 'New password must be at least 6 characters' });
    if (next !== confirm) return setPwMsg({ kind: 'error', text: 'New passwords do not match' });

    setPwBusy(true);
    try {
      await api.patch('/auth/password', { currentPassword: current, newPassword: next });
      setCurrent('');
      setNext('');
      setConfirm('');
      setPwMsg({ kind: 'info', text: 'Password changed.' });
    } catch (err) {
      setPwMsg({ kind: 'error', text: err.message });
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <div className="page">
      <h1>Settings</h1>

      <section className="card settings-card">
        <h2>Profile</h2>
        <form className="form" onSubmit={saveProfile}>
          <label className="field">
            <span>Name</span>
            <input type="text" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {profileMsg && <div className={`alert alert-${profileMsg.kind}`}>{profileMsg.text}</div>}
          <button className="btn" type="submit" disabled={profileBusy || !nameChanged}>
            {profileBusy ? 'Saving…' : 'Save'}
          </button>
        </form>
      </section>

      <section className="card settings-card">
        <h2>Change password</h2>
        <form className="form" onSubmit={changePassword}>
          <label className="field">
            <span>Current password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </label>
          <label className="field">
            <span>New password</span>
            <input
              type="password"
              required
              minLength={6}
              maxLength={72}
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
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
          {pwMsg && <div className={`alert alert-${pwMsg.kind}`}>{pwMsg.text}</div>}
          <div className="row">
            <button className="btn" type="submit" disabled={pwBusy}>
              {pwBusy ? 'Saving…' : 'Change password'}
            </button>
            <Link to="/forgot-password">Forgot your current password?</Link>
          </div>
        </form>
      </section>
    </div>
  );
}
