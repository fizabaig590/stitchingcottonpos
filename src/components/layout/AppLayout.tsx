import React from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { usePosStore } from '../../store/usePosStore';
import { defaultPagesForRole } from '../../pages/pageHelpers';

const pages = [
  { id: 'dashboard', label: '🏠 Dashboard', path: '/dashboard', admin: false },
  { id: 'ceo', label: '👑 CEO Page', path: '/ceo', admin: true },
  { id: 'changepassword', label: '🔐 Change Password', path: '/changepassword', admin: true },
  { id: 'security', label: '🛡️ Security File', path: '/security', admin: true },
  { id: 'users', label: '🔐 Add User File', path: '/users', admin: true },
  { id: 'masters', label: '🗂️ Master File', path: '/masters', admin: true },
  { id: 'entry', label: '➕ Data Entry', path: '/entry', admin: false },
  { id: 'bulk', label: '📤 Bulk Upload', path: '/bulk', admin: false },

  { id: 'sales', label: '🛒 Sale Sheet', path: '/sales', admin: false },
  { id: 'purchases', label: '🧾 Purchases', path: '/purchases', admin: false },
  { id: 'preparing', label: '🏷️ Preparing', path: '/preparing', admin: false },
  { id: 'costing', label: '📐 Costing', path: '/costing', admin: false },
  { id: 'expense', label: '💸 Expense', path: '/expense', admin: false },
  { id: 'payment', label: '💳 Payment', path: '/payment', admin: false },
  { id: 'receivable', label: '📥 Receivable', path: '/receivable', admin: false },
  { id: 'payable', label: '📤 Payable', path: '/payable', admin: false },
  { id: 'inventory', label: '📦 Inventory', path: '/inventory', admin: false },

  { id: 'invoice', label: '🧾 Invoice Print', path: '/invoice', admin: false },

  { id: 'backup', label: '💾 Backup / Restore', path: '/backup', admin: true },
  { id: 'records', label: '📋 All Records', path: '/records', admin: true },
  { id: 'activity', label: '📝 Activity Report', path: '/activity', admin: true },
  { id: 'reports', label: '📑 Reports', path: '/reports', admin: true },
];

export function AppLayout() {
  const currentUser = usePosStore((s) => s.currentUser);
  const logout = usePosStore((s) => s.logout);
  const lockApp = usePosStore((s) => s.lockApp);
  const refreshFromLocalStorage = usePosStore((s) => s.refreshFromLocalStorage);
  const exportBackup = usePosStore((s) => s.exportBackup);
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = React.useState('');

  const allowed = React.useMemo(() => {
    if (!currentUser) return new Set<string>();
    if (currentUser.role === 'CEO') return new Set(pages.map((p) => p.id));
    return new Set(currentUser.assignedPages || defaultPagesForRole(currentUser.role));
  }, [currentUser]);

  const title = React.useMemo(() => {
    const id = pages.find((p) => p.path === location.pathname)?.id;
    if (id === 'security') return '🛡️ Security File';
    if (id === 'users') return '🔐 Add User File';
    if (id === 'masters') return '🗂️ Master File';
    if (id === 'entry') return '➕ Data Entry';
    if (id === 'ceo') return '👑 CEO Page';
    return pages.find((p) => p.path === location.pathname)?.label || 'Page';
  }, [location.pathname]);

  const downloadBackup = () => {
    const blob = new Blob([exportBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SECURE_ERP_BACKUP_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Backup downloaded');
    window.setTimeout(() => setStatus(''), 1800);
  };

  const refreshApp = () => {
    refreshFromLocalStorage();
    setStatus('Data refreshed');
    window.setTimeout(() => setStatus(''), 1800);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">
          <img src="/image.png" alt="Stitching Cotton logo" className="sidebar-logo-img" />
          <h2>Stitching Cotton</h2>
        </div>

        <div className="nav" aria-label="Navigation">
          {pages
            .filter((p) => (currentUser?.role === 'CEO' ? true : allowed.has(p.id)))
            .map((p) => (
              <NavLink
                key={p.id}
                to={p.path}
                className={({ isActive }) => (isActive ? 'nav-btn active' : 'nav-btn')}
              >
                {p.label}
              </NavLink>
            ))}
        </div>
      </aside>

      <main className="main">
        <div className="top">
          <div>
            <h1 id="pageTitle">{title}</h1>
          </div>

          <div className="top-actions">
            <button className="btn blue-bg" type="button" onClick={refreshApp}>Refresh</button>
            <button className="btn green-bg" type="button" onClick={downloadBackup}>Save Latest File</button>
            <button className="btn orange-bg" type="button" onClick={() => { lockApp(); navigate('/login'); }}>Lock</button>
            <button className="btn red-bg" type="button" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
            <span id="whoami">{currentUser ? `${currentUser.name} (${currentUser.role})` : ''}</span>
            {status ? <span className="top-status">{status}</span> : null}
          </div>
        </div>

        <Outlet />
      </main>
    </div>
  );
}

