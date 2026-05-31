import { useMemo, useState } from 'react';

import { useNavigate } from 'react-router-dom';
import { usePosStore } from '../store/usePosStore';

export function LoginPage() {
  const navigate = useNavigate();
  const login = usePosStore((s) => s.login);

  const [name, setName] = useState('CEO');
  const [password, setPassword] = useState('1234');
  const [error, setError] = useState<string>('');
  const [lockedHint, setLockedHint] = useState<string>('');

  const lockText = useMemo(() => lockedHint, [lockedHint]);

  return (
    <div className="login">
      <div className="login-brand">
        <img src="/image.png" alt="Stitching Cotton logo" className="login-logo" />
        <h1>Stitching Cotton</h1>
        <p>Production, sales, inventory, invoices, and accounts in one secure workspace.</p>
        <div className="login-brand-strip">
          <span>Offline ERP</span>
          <span>Local Backup</span>
          <span>Audit Ready</span>
        </div>
      </div>

      <div className="login-box">
        <div className="login-box-head">
          <span className="login-kicker">Welcome back</span>
          <h2>Sign in to continue</h2>
          <p>Default CEO Login: <b>CEO</b> / <b>1234</b></p>
        </div>

        <div className="login-field">
          <label>User Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="username"
            placeholder="Enter user name"
          />
        </div>

        <div className="login-field">
          <label>Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            placeholder="Enter password"
          />
        </div>

        <button
          className="login-submit"
          onClick={() => {
            setError('');
            const res = login(name, password);
            if (!res.ok) {
              setError(res.error);
              return;
            }
            setLockedHint('');
            navigate('/dashboard');
          }}
        >
          Login Securely
        </button>

        <p className="login-secure-note">
          Secure mode includes password hashing, login lock, session timeout, and audit logs.
        </p>

        {lockText ? <div className="notice">{lockText}</div> : null}
        {error ? <div className="notice" style={{ borderColor: '#fca5a5', color: '#991b1b' }}>{error}</div> : null}
      </div>
    </div>
  );
}

