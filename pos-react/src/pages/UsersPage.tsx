import React from 'react';
import { usePosStore } from '../store/usePosStore';
import type { Role, User } from '../store/posTypes';
import { assignablePages, defaultPagesForRole } from './pageHelpers';

export function UsersPage() {
  const users = usePosStore((s) => s.users);
  const addUser = usePosStore((s) => s.addUser);
  const removeUser = usePosStore((s) => s.removeUser);
  const updateUserField = usePosStore((s) => s.updateUserField);

  const [name, setName] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [role, setRole] = React.useState<Role>('LIMITED');
  const [pages, setPages] = React.useState<string[]>(defaultPagesForRole('LIMITED'));
  const [message, setMessage] = React.useState('');

  const applyRole = (nextRole: Role) => {
    setRole(nextRole);
    if (nextRole !== 'CUSTOM') setPages(defaultPagesForRole(nextRole));
  };

  const togglePage = (page: string) => {
    setPages((current) => {
      const next = current.includes(page) ? current.filter((p) => p !== page) : [...current, page];
      return next.includes('dashboard') ? next : ['dashboard', ...next];
    });
    setRole((r) => (r === 'CEO' ? r : 'CUSTOM'));
  };

  const onAdd = () => {
    setMessage('');
    if (!name.trim() || !password.trim()) {
      setMessage('Enter username and password.');
      return;
    }
    if (users.some((u) => u.name.toLowerCase() === name.trim().toLowerCase())) {
      setMessage('User already exists.');
      return;
    }
    addUser({
      name: name.trim(),
      password,
      role,
      assignedPages: role === 'CEO' ? defaultPagesForRole('CEO') : pages,
    } as Omit<User, 'id'> & { password: string });
    setName('');
    setPassword('');
    setMessage('User added.');
  };

  return (
    <div className="page active">
      <div className="banner">ADD USER OPTION</div>
      <div className="panel">
        <h2>Add User</h2>
        <div className="grid">
          <div>
            <label>User Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <label>Role</label>
            <select value={role} onChange={(e) => applyRole(e.target.value as Role)}>
              <option value="CEO">CEO / Admin - Full Access</option>
              <option value="LIMITED">Limited User - Entry Only</option>
              <option value="SALES">Sales User - Sales Only</option>
              <option value="ACCOUNT">Account User - Account Only</option>
              <option value="CUSTOM">Custom Assign Filter</option>
            </select>
          </div>
        </div>

        <label>Assign Filter / Pages</label>
        <div className="check-grid">
          {assignablePages.map((p) => (
            <label key={p} className="check-row">
              <input
                type="checkbox"
                checked={pages.includes(p)}
                onChange={() => togglePage(p)}
                disabled={p === 'dashboard'}
              />
              {p}
            </label>
          ))}
        </div>

        <button className="btn green-bg" type="button" onClick={onAdd}>Add User</button>
        {message ? <div className="notice">{message}</div> : null}
        <div className="notice" style={{ marginTop: 12 }}>
          User Limits: CEO = Full Access, Limited = Entry/Sheets only, Sales = Sales only, Account = Payment/Receivable/Payable only.
        </div>
      </div>

      <div className="panel">
        <h2>User List</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User Name</th>
                <th>Password</th>
                <th>Limit / Role</th>
                <th>Assigned Pages</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><input value={u.name} onChange={(e) => updateUserField(u.id, 'name', e.target.value)} /></td>
                  <td>••••••</td>
                  <td>
                    <select value={u.role} onChange={(e) => updateUserField(u.id, 'role', e.target.value)}>
                      <option value="CEO">CEO</option>
                      <option value="LIMITED">LIMITED</option>
                      <option value="SALES">SALES</option>
                      <option value="ACCOUNT">ACCOUNT</option>
                      <option value="CUSTOM">CUSTOM</option>
                    </select>
                  </td>
                  <td>{(u.assignedPages || defaultPagesForRole(u.role)).join(', ')}</td>
                  <td>
                    <button className="smallbtn delete" type="button" onClick={() => confirm('Remove user?') && removeUser(u.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

