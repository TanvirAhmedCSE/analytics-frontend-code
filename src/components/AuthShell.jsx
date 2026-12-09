import { APP_NAME } from '../config';

const FEATURES = [
  'Upload any CSV or JSON file and get charts instantly',
  'Filter data and watch every number update live',
  'Admin and Viewer roles, with PDF and CSV reports',
];

export default function AuthShell({ title, subtitle, note, children }) {
  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <div className="brand">{APP_NAME}</div>
        <h2>Turn raw data into clear insight.</h2>
        <ul>
          {FEATURES.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        {note && <p className="auth-note">{note}</p>}
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <div className="brand mobile-brand">{APP_NAME}</div>
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  );
}
