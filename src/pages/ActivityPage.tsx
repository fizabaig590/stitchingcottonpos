import React from 'react';
import { usePosStore } from '../store/usePosStore';

export function ActivityPage() {
  const auditLogs = usePosStore((s) => s.auditLogs);
  const [q, setQ] = React.useState('');

  const list = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    return auditLogs
      .filter((a) => (!s ? true : JSON.stringify(a).toLowerCase().includes(s)))
      .slice()
      .reverse();
  }, [auditLogs, q]);

  return (
    <div className="page">
      <div className="banner">📝 USER ACTIVITY REPORT</div>
      <div className="panel">
        <h2>Activity / Audit Report</h2>
        <div className="toolbar">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search activity..." />
          <button className="btn blue-bg" type="button" onClick={() => window.print()}>
            Print/PDF
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>User</th>
                <th>Role</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a, idx) => (
                <tr key={idx}>
                  <td>{a.time}</td>
                  <td>{a.user}</td>
                  <td>{a.role}</td>
                  <td>{a.action}</td>
                  <td>{a.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

