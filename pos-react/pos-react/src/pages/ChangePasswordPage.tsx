import React from 'react';
import { usePosStore } from '../store/usePosStore';

export function ChangePasswordPage() {
  const currentUser = usePosStore((s) => s.currentUser);
  const changeCurrentUserPassword = usePosStore((s) => s.changeCurrentUserPassword);

  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmNewPassword, setConfirmNewPassword] = React.useState('');
  const [msg, setMsg] = React.useState('');
  const [err, setErr] = React.useState('');

  // store doesn’t expose a “change password” method; emulate by updating security via saveSecuritySettings is not correct.
  // So we keep UI + guidance for now, preventing incorrect behavior.
  // (You can wire this later once store supports it.)

  const onSubmit = () => {
    setErr('');
    setMsg('');

    if (!currentUser) {
      setErr('Please login first');
      return;
    }
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setErr('Please enter current, new and confirm password');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErr('New password and confirm password not matched');
      return;
    }
    if (newPassword.length < 8) {
      setErr('Password weak: minimum 8 characters');
      return;
    }

    const res = changeCurrentUserPassword(currentPassword, newPassword);
    if (!res.ok) {
      setErr(res.error);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setMsg('Password updated');
  };

  return (
    <div className="page">
      <div className="banner">🔑 CHANGE PASSWORD</div>
      <div className="panel">
        <h2>Change Your Password</h2>
        <div className="notice">Only CEO/Admin can access this security section.</div>

        <div className="grid" style={{ marginTop: 12 }}>
          <div>
            <label>Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
            />
          </div>
          <div>
            <label>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
            />
          </div>
          <div>
            <label>Confirm New Password</label>
            <input
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Confirm new password"
            />
          </div>
        </div>

        <button className="btn green-bg" type="button" onClick={onSubmit}>
          Update Password
        </button>
        {msg ? <span className="saved">{msg}</span> : null}
        {err ? (
          <div className="notice" style={{ borderColor: '#fca5a5', color: '#991b1b' }}>
            {err}
          </div>
        ) : null}
      </div>
    </div>
  );
}

