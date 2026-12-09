import { useRef, useState } from 'react';
import { api } from '../api';

const MAX_BYTES = 5 * 1024 * 1024;

export default function UploadForm({ onUploaded }) {
  const fileRef = useRef(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const file = fileRef.current?.files?.[0];
    if (!file) return setError('Choose a CSV or JSON file first.');
    if (file.size > MAX_BYTES) return setError('The file is larger than 5 MB.');

    const form = new FormData();
    form.append('file', file);
    if (name.trim()) form.append('name', name.trim());

    setBusy(true);
    try {
      const created = await api.post('/datasets', form);
      if (fileRef.current) fileRef.current.value = '';
      setName('');
      onUploaded(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card upload-form" onSubmit={onSubmit}>
      <strong>Upload a dataset</strong>
      <input ref={fileRef} type="file" accept=".csv,.json" />
      <input type="text" placeholder="Name (optional)" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
      <button className="btn" type="submit" disabled={busy}>
        {busy ? (
          <>
            <span className="spinner" /> Uploading
          </>
        ) : (
          'Upload'
        )}
      </button>
      {error && <div className="alert alert-error">{error}</div>}
    </form>
  );
}
