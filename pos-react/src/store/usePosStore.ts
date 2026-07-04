import { create } from 'zustand';
import { DEFAULT_AUTO_DOWNLOAD_SETTINGS } from './posDefaults';
import { loadInitialState, persistState } from './posStorage';
import type {
  ERPRecord,
  Master,
  PosState,
  SecuritySettings,
  User,
} from './posTypes';
import { hashPassword, oldHashPassword } from './crypto';

function auditUser(
  currentUser: User | null,
  action: string,
  detail: string,
  prevAuditLogs: PosState['auditLogs']
) {
  const next = [...prevAuditLogs];
  next.push({
    time: new Date().toLocaleString(),
    user: currentUser ? currentUser.name : 'SYSTEM',
    role: currentUser ? currentUser.role : '',
    action,
    detail: detail || '',
  });
  return next.length > 500 ? next.slice(-500) : next;
}

type TimerHandle = ReturnType<typeof setTimeout> | null;

type LoginResult = { ok: true } | { ok: false; error: string };

type UserLegacy = User & { password?: string; passwordHash?: string };

export type PosStore = PosState & {
  login: (name: string, password: string) => LoginResult;
  logout: () => void;
  lockApp: () => void;
  setSessionTimeoutTimer: (ms: number) => void;
  resetSessionTimer: () => void;
  changeCurrentUserPassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: true } | { ok: false; error: string };

  addUser: (u: Omit<User, 'id'> & { id?: string }) => void;
  removeUser: (id: string) => void;
  updateUserField: (id: string, key: keyof User, value: unknown) => void;

  addMaster: (m: Omit<Master, 'id'> & { id?: string }) => void;
  removeMaster: (id: string) => void;
  updateMasterField: (id: string, key: keyof Master, value: unknown) => void;

  addRecord: (
    r: Omit<ERPRecord, 'id' | 'source' | 'variant'> & {
      id?: string;
      source?: string;
      variant?: string;
    }
  ) => void;
  updateRecordField: (id: string, key: keyof ERPRecord, value: unknown) => void;
  removeRecord: (id: string) => void;
  removeRecords: (ids: string[]) => void;

  saveSecuritySettings: (s: Partial<SecuritySettings>) => void;
  clearAuditLogs: () => void;

  refreshFromLocalStorage: () => void;
  forceReload: () => void;

  exportBackup: () => string;
  importBackupJson: (jsonText: string) =>
    | { ok: true }
    | { ok: false; error: string };
  clearAllData: () => void;

  setAutoDownloadSettings: (
    s: Partial<PosState['autoDownloadSettings']>
  ) => void;
};

let sessionTimer: TimerHandle = null;

export const usePosStore = create<PosStore>((set, get) => {
  const initial = loadInitialState();

  const autoDownloadSettings =
    initial.autoDownloadSettings || DEFAULT_AUTO_DOWNLOAD_SETTINGS;

  // Normalize users (migrate password/passwordHash)
  const normalizedUsers = initial.users.map((u) => {
    const legacy = u as UserLegacy;

    if (legacy.passwordHash) return legacy;

    if (legacy.password && String(legacy.password).length > 0) {
      legacy.passwordHash = hashPassword(String(legacy.password));
      delete legacy.password;
      return legacy;
    }

    legacy.passwordHash = hashPassword('1234');
    return legacy;
  });

  if (JSON.stringify(normalizedUsers) !== JSON.stringify(initial.users)) {
    persistState({ users: normalizedUsers });
  }

  return {
    ...initial,
    users: normalizedUsers,
    autoDownloadSettings,
    currentUser: null,

    login: (name, password) => {
      const state = get();
      const now = Date.now();

      if (state.loginLockedUntil && now < state.loginLockedUntil) {
        const mins = Math.ceil((state.loginLockedUntil - now) / 60000);
        return {
          ok: false,
          error: `Login locked. Try again after ${mins} minute(s).`,
        };
      }

      const n = String(name || '').trim();
      const p = String(password || '').trim();

      const u = state.users.find((x) => x.name === n);

      const checkPassword = (user: UserLegacy | undefined, pass: string): boolean => {
        if (!user) return false;

        if (user.passwordHash) {
          if (user.passwordHash === hashPassword(pass)) return true;
          if (String(user.passwordHash).indexOf('HASH_') === 0) {
            return user.passwordHash === oldHashPassword(pass);
          }
          return false;
        }

        // legacy plaintext (should not happen after normalization)
        if (typeof user.password === 'string') return user.password === pass;
        return false;
      };

      if (!u || !checkPassword(u as UserLegacy, p)) {
        const failed = state.failedLoginAttempts + 1;
        const maxAttempts = state.securitySettings.maxLoginAttempts || 5;
        const nextLocked =
          failed >= maxAttempts
            ? Date.now() + 5 * 60 * 1000
            : state.loginLockedUntil;

        set({
          failedLoginAttempts: failed,
          loginLockedUntil: nextLocked,
        });
        persistState({
          failedLoginAttempts: failed,
          loginLockedUntil: nextLocked,
        });

        const auditLogs = auditUser(
          state.currentUser,
          'FAILED_LOGIN',
          `User: ${n}`,
          state.auditLogs
        );
        set({ auditLogs });
        persistState({ auditLogs });

        return {
          ok: false,
          error:
            failed >= maxAttempts
              ? 'Too many wrong attempts. Login locked for 5 minutes.'
              : 'Wrong login',
        };
      }

      // ensure passwordHash exists
      const users = state.users.map((x) => {
        if (x.id !== u.id) return x;
        const legacy = x as UserLegacy;
        if (!legacy.passwordHash) {
          legacy.passwordHash = hashPassword(p);
          delete legacy.password;
        }
        return legacy;
      });

      const auditLogs = auditUser(
        state.currentUser,
        'LOGIN',
        'Successful login',
        state.auditLogs
      );

      set({
        users,
        currentUser: u,
        failedLoginAttempts: 0,
        loginLockedUntil: 0,
        auditLogs,
      });
      persistState({
        users,
        failedLoginAttempts: 0,
        loginLockedUntil: 0,
        auditLogs,
      });

      get().resetSessionTimer();
      return { ok: true };
    },

    logout: () => {
      const state = get();
      const auditLogs = auditUser(
        state.currentUser,
        'LOGOUT',
        'User logged out',
        state.auditLogs
      );

      if (sessionTimer) {
        clearTimeout(sessionTimer);
        sessionTimer = null;
      }

      set({ currentUser: null, auditLogs });
      persistState({ auditLogs });
    },

    lockApp: () => {
      const state = get();
      const auditLogs = auditUser(
        state.currentUser,
        'APP_LOCK',
        'Manual lock',
        state.auditLogs
      );

      if (sessionTimer) {
        clearTimeout(sessionTimer);
        sessionTimer = null;
      }

      set({ currentUser: null, auditLogs });
      persistState({ auditLogs });
    },

    setSessionTimeoutTimer: (ms: number) => {
      if (sessionTimer) clearTimeout(sessionTimer);
      sessionTimer = setTimeout(() => {
        get().logout();
      }, ms);
    },

    resetSessionTimer: () => {
      const state = get();
      if (!state.currentUser) return;
      const mins = state.securitySettings.sessionTimeoutMin || 30;
      get().setSessionTimeoutTimer(mins * 60 * 1000);
    },

    changeCurrentUserPassword: (currentPassword, newPassword) => {
      const state = get();
      const currentUser = state.currentUser;
      if (!currentUser) return { ok: false, error: 'Please login first' };

      const user = state.users.find((u) => u.id === currentUser.id) as
        | UserLegacy
        | undefined;
      if (!user) return { ok: false, error: 'User not found' };

      const currentHash = hashPassword(currentPassword);
      const oldHash = oldHashPassword(currentPassword);
      const matches =
        user.passwordHash === currentHash ||
        user.passwordHash === oldHash ||
        user.password === currentPassword;

      if (!matches) return { ok: false, error: 'Current password is wrong' };
      if (!newPassword || newPassword.length < 8) {
        return { ok: false, error: 'Password weak: minimum 8 characters' };
      }

      const users = state.users.map((u) =>
        u.id === currentUser.id
          ? ({ ...u, passwordHash: hashPassword(newPassword), password: undefined } as User)
          : u
      );
      const nextCurrentUser =
        users.find((u) => u.id === currentUser.id) || currentUser;

      const auditLogs = auditUser(
        currentUser,
        'CHANGE_PASSWORD',
        'Password updated',
        state.auditLogs
      );

      set({ users, currentUser: nextCurrentUser, auditLogs });
      persistState({ users, auditLogs });
      return { ok: true };
    },

    addUser: (u) => {
      const name = String(u.name || '').trim();
      const role = u.role;

      const pass = (u as { password?: unknown }).password;
      if (!name || !role || typeof pass !== 'string' || pass.length === 0) return;

      const id = u.id || `U${Date.now()}`;
      const passwordHash = hashPassword(pass);
      const assignedPages = (u as { assignedPages?: string[] }).assignedPages;

      const newUser: User = {
        id,
        name,
        role,
        assignedPages,
        passwordHash,
      };

      const users = [...get().users, newUser];
      set({ users });
      persistState({ users });

      const auditLogs = auditUser(
        get().currentUser,
        'ADD_USER',
        `Added user: ${name} Role: ${role}`,
        get().auditLogs
      );
      set({ auditLogs });
      persistState({ auditLogs });
    },

    removeUser: (id) => {
      const users = get().users.filter((u) => u.id !== id);
      set({ users });
      persistState({ users });
    },

    updateUserField: (id, key, value) => {
      const users = get().users.map((u) => {
        if (u.id !== id) return u;
        return { ...u, [key]: value } as User;
      });
      set({ users });
      persistState({ users });

      const auditLogs = auditUser(
        get().currentUser,
        'UPDATE_USER',
        `Field ${String(key)}`,
        get().auditLogs
      );
      set({ auditLogs });
      persistState({ auditLogs });
    },

    addMaster: (m) => {
      const type = String(m.type || '').trim();
      const name = String(m.name || '').trim();
      const details = String(m.details || '');
      if (!type || !name) return;

      const exists = get().masters.some((x) => {
        const sameType = String(x.type).toLowerCase() === type.toLowerCase();
        const sameName = String(x.name).toLowerCase() === name.toLowerCase();
        if (!sameType || !sameName) return false;
        if (type.toLowerCase() === 'article') {
          return String(x.details || '').toLowerCase() === details.toLowerCase();
        }
        return true;
      });
      if (exists) return;

      const id = m.id || `M${Date.now()}`;
      const masters = [...get().masters, { id, type, name, details }];
      set({ masters });
      persistState({ masters });
    },

    removeMaster: (id) => {
      const masters = get().masters.filter((m) => m.id !== id);
      set({ masters });
      persistState({ masters });
    },

    updateMasterField: (id, key, value) => {
      const masters = get().masters.map((m) => (m.id === id ? { ...m, [key]: value } : m));
      set({ masters });
      persistState({ masters });
    },

    addRecord: (r) => {
      const id =
        r.id || `R${Date.now()}${Math.random().toString(16).slice(2)}`;

      const base: ERPRecord = {
        id,
        date: r.date || '',
        type: r.type,
        category: r.category,
        vendor: r.vendor,
        article: r.article,
        variant: r.variant || '',
        qty: String(r.qty ?? ''),
        amount: String(r.amount ?? ''),
        method: r.method,
        status: r.status,
        details: r.details,
        source: r.source || 'Manual',
      };

      const records: ERPRecord[] = [...get().records, base];

      if (base.type === 'Purchase' && base.source !== 'Manual Inventory' && base.source !== 'Bulk Stock') {
        records.push({
          ...base,
          id: `R${Date.now()}P`,
          type: 'Payable',
          details: `Auto payable: ${base.details}`,
          source: 'Auto Purchase',
        });
        records.push({
          ...base,
          id: `R${Date.now()}PM`,
          type: 'Payment',
          details: `Purchase payment: ${base.details}`,
          source: 'Auto Purchase',
        });
      }

      if (base.type === 'Sale') {
        records.push({
          ...base,
          id: `R${Date.now()}R`,
          type: 'Receivable',
          details: `Auto receivable: ${base.details}`,
          source: 'Auto Sale',
        });
      }

      if (base.type === 'Expense') {
        records.push({
          ...base,
          id: `R${Date.now()}E`,
          type: 'Payment',
          details: `Expense payment: ${base.details}`,
          source: 'Auto Expense',
        });
      }

      if (base.type === 'Costing') {
        records.push({
          ...base,
          id: `R${Date.now()}C`,
          type: 'Payable',
          details: `Costing payable: ${base.details}`,
          source: 'Auto Costing',
        });
      }

      if (base.type === 'Preparing') {
        records.push({
          ...base,
          id: `R${Date.now()}PR`,
          type: 'Payable',
          details: `Preparing payable: ${base.details}`,
          source: 'Auto Preparing',
        });
      }

      set({ records });
      persistState({ records });

      const auditLogs = auditUser(
        get().currentUser,
        'ADD_RECORD',
        `Type: ${base.type}`,
        get().auditLogs
      );
      set({ auditLogs });
      persistState({ auditLogs });
    },

    updateRecordField: (id, key, value) => {
      const records = get().records.map((r) =>
        r.id === id ? { ...r, [key]: value } : r
      );
      set({ records });
      persistState({ records });
    },

    removeRecord: (id) => {
      const target = get().records.find((r) => r.id === id);
      const records = get().records.filter((r) => r.id !== id);
      set({ records });
      persistState({ records });

      const auditLogs = auditUser(
        get().currentUser,
        'DELETE_RECORD',
        target ? `Type: ${target.type} Amount: ${target.amount}` : `ID: ${id}`,
        get().auditLogs
      );
      set({ auditLogs });
      persistState({ auditLogs });
    },

    removeRecords: (ids) => {
      const idSet = new Set(ids);
      const removed = get().records.filter((r) => idSet.has(r.id));
      const records = get().records.filter((r) => !idSet.has(r.id));
      set({ records });
      persistState({ records });

      const auditLogs = auditUser(
        get().currentUser,
        'DELETE_RECORDS',
        `Deleted ${removed.length} record(s)`,
        get().auditLogs
      );
      set({ auditLogs });
      persistState({ auditLogs });
    },

    saveSecuritySettings: (s) => {
      const securitySettings: SecuritySettings = {
        ...get().securitySettings,
        ...s,
      };
      set({ securitySettings });
      persistState({ securitySettings });

      const auditLogs = auditUser(
        get().currentUser,
        'SECURITY_SETTINGS',
        'Settings updated',
        get().auditLogs
      );
      set({ auditLogs });
      persistState({ auditLogs });

      get().resetSessionTimer();
    },

    clearAuditLogs: () => {
      set({ auditLogs: [] });
      persistState({ auditLogs: [] });
    },

    refreshFromLocalStorage: () => {
      const initial = loadInitialState();
      set({
        records: initial.records,
        masters: initial.masters,
        users: initial.users,
        auditLogs: initial.auditLogs,
        securitySettings: initial.securitySettings,
        failedLoginAttempts: initial.failedLoginAttempts,
        loginLockedUntil: initial.loginLockedUntil,
        lastUpdate: initial.lastUpdate,
        autoDownloadSettings: initial.autoDownloadSettings,
        currentUser: get().currentUser
          ? initial.users.find((u) => u.id === get().currentUser?.id) || null
          : null,
      });
    },

    forceReload: () => {
      get().refreshFromLocalStorage();
    },

    exportBackup: () => {
      const data = {
        records: get().records,
        masters: get().masters,
        users: get().users,
        auditLogs: get().auditLogs,
        securitySettings: get().securitySettings,
        backupDate: new Date().toISOString(),
        secureVersion: 'V27',
      };
      return JSON.stringify(data, null, 2);
    },

    importBackupJson: (jsonText) => {
      try {
        const d: unknown = JSON.parse(jsonText);
        if (!d || typeof d !== 'object') {
          return { ok: false, error: 'Invalid backup JSON' };
        }

        const obj = d as {
          records?: ERPRecord[];
          masters?: Master[];
          users?: User[];
          auditLogs?: PosState['auditLogs'];
          securitySettings?: SecuritySettings;
        };

        const records = Array.isArray(obj.records) ? obj.records : [];
        const masters = Array.isArray(obj.masters) ? obj.masters : [];
        const users = Array.isArray(obj.users) ? obj.users : [];
        const auditLogs = Array.isArray(obj.auditLogs) ? obj.auditLogs : [];
        const securitySettings = obj.securitySettings || get().securitySettings;

        set({ records, masters, users, auditLogs, securitySettings });
        persistState({ records, masters, users, auditLogs, securitySettings });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Invalid backup JSON' };
      }
    },

    clearAllData: () => {
      localStorage.removeItem('v7_records');
      localStorage.removeItem('v7_masters');
      localStorage.removeItem('v7_users');
      localStorage.removeItem('v7_audit_logs');
      localStorage.removeItem('v7_security_settings');
      refresh();
    },

    setAutoDownloadSettings: (s) => {
      const autoDownloadSettings = {
        ...get().autoDownloadSettings,
        ...s,
      };
      set({ autoDownloadSettings });
      persistState({ autoDownloadSettings });
    },
  };

  function refresh() {
    const initial = loadInitialState();
    set({ ...initial, currentUser: null });
  }
});

