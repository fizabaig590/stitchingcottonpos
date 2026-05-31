import React from 'react';
import { usePosStore } from '../store/usePosStore';

export function SecurityPage() {
  const auditLogs = usePosStore((s) => s.auditLogs);
  const settings = usePosStore((s) => s.securitySettings);
  const saveSecuritySettings = usePosStore((s) => s.saveSecuritySettings);
  const clearAuditLogs = usePosStore((s) => s.clearAuditLogs);
  const [sessionTimeoutMin, setSessionTimeoutMin] = React.useState(settings.sessionTimeoutMin);
  const [maxLoginAttempts, setMaxLoginAttempts] = React.useState(settings.maxLoginAttempts);
  const [search, setSearch] = React.useState('');
  const [msg, setMsg] = React.useState('');

  const logs = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((a) => !q || JSON.stringify(a).toLowerCase().includes(q)).slice().reverse();
  }, [auditLogs, search]);

  return (
    <div className="page active">
      <div className="banner">🛡️ SECURITY CENTER — CEO ONLY</div>
      <div className="cards">
        <div className="card"><div className="label">Audit Logs</div><div className="value blue">{auditLogs.length}</div></div>
        <div className="card"><div className="label">Session Timeout</div><div className="value green">{settings.sessionTimeoutMin} min</div></div>
        <div className="card"><div className="label">Max Wrong Attempts</div><div className="value orange">{settings.maxLoginAttempts}</div></div>
      </div>
      <div className="panel">
        <h2>Security Settings {msg ? <span className="saved">{msg}</span> : null}</h2>
        <div className="grid">
          <div><label>Session Timeout Minutes</label><input type="number" value={sessionTimeoutMin} onChange={(e) => setSessionTimeoutMin(Number(e.target.value))} /></div>
          <div><label>Max Wrong Login Attempts</label><input type="number" value={maxLoginAttempts} onChange={(e) => setMaxLoginAttempts(Number(e.target.value))} /></div>
        </div>
        <button className="btn green-bg" type="button" onClick={() => { saveSecuritySettings({ sessionTimeoutMin, maxLoginAttempts }); setMsg('Saved'); }}>Save Security Settings</button>
        <button className="btn red-bg" type="button" onClick={() => confirm('Clear audit logs?') && clearAuditLogs()}>Clear Audit Logs</button>
      </div>

      <div className="panel">
        <h2>Audit Logs</h2>
        <div className="toolbar">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search audit logs..." />
          <button className="btn blue-bg" type="button" onClick={() => setSearch('')}>Refresh Logs</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Time</th><th>User</th><th>Role</th><th>Action</th><th>Details</th></tr></thead>
            <tbody>
              {logs.map((a, idx) => <tr key={`${a.time}-${idx}`}><td>{a.time}</td><td>{a.user}</td><td>{a.role}</td><td>{a.action}</td><td>{a.detail}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2>Security Guide</h2>
        <div className="notice">
          Important: Ye ERP offline browser/localStorage based hai. Local use ke liye password hashing, login lock, session timeout aur audit logs available hain. Public hosting ke liye backend database aur server authentication zaroori hoga.
        </div>
      </div>
    </div>
  );
}

