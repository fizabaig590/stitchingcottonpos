import { DEFAULT_MASTERS, DEFAULT_USERS, STORAGE_KEYS } from './posDefaults';
import type {
  AuditLog,
  Master,
  PosState,
  ERPRecord,
  SecuritySettings,
  User,
  AutoDownloadSettings,
} from './posTypes';

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadInitialState(): PosState {
  const records = safeJsonParse<ERPRecord[]>(
    localStorage.getItem(STORAGE_KEYS.records),
    []
  );

  const masters = safeJsonParse<Master[]>(
    localStorage.getItem(STORAGE_KEYS.masters),
    DEFAULT_MASTERS
  );

  const users = safeJsonParse<User[]>(
    localStorage.getItem(STORAGE_KEYS.users),
    DEFAULT_USERS
  );

  const auditLogs = safeJsonParse<AuditLog[]>(
    localStorage.getItem(STORAGE_KEYS.auditLogs),
    []
  );

  const securitySettings = safeJsonParse<SecuritySettings>(
    localStorage.getItem(STORAGE_KEYS.securitySettings),
    { sessionTimeoutMin: 30, maxLoginAttempts: 5 }
  );

  const failedLoginAttempts = parseInt(
    localStorage.getItem(STORAGE_KEYS.failedLoginAttempts) || '0',
    10
  );
  const loginLockedUntil = parseInt(
    localStorage.getItem(STORAGE_KEYS.loginLockedUntil) || '0',
    10
  );

  const autoDownloadSettings = safeJsonParse<AutoDownloadSettings>(
    localStorage.getItem(STORAGE_KEYS.autoDownloadSettings),
    { html: false, backup: false }
  );

  const lastUpdate = parseInt(localStorage.getItem(STORAGE_KEYS.lastUpdate) || '0', 10);

  return {
    records,
    masters,
    users,
    auditLogs,
    securitySettings,
    failedLoginAttempts,
    loginLockedUntil,
    currentUser: null,
    lastUpdate,
    autoDownloadSettings,
  };
}

export function persistState(partial: Partial<PosState>) {
  if (partial.records) {
    localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(partial.records));
  }
  if (partial.masters) {
    localStorage.setItem(STORAGE_KEYS.masters, JSON.stringify(partial.masters));
  }
  if (partial.users) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(partial.users));
  }
  if (partial.auditLogs) {
    localStorage.setItem(STORAGE_KEYS.auditLogs, JSON.stringify(partial.auditLogs));
  }
  if (partial.securitySettings) {
    localStorage.setItem(
      STORAGE_KEYS.securitySettings,
      JSON.stringify(partial.securitySettings)
    );
  }
  if (typeof partial.failedLoginAttempts === 'number') {
    localStorage.setItem(
      STORAGE_KEYS.failedLoginAttempts,
      String(partial.failedLoginAttempts)
    );
  }
  if (typeof partial.loginLockedUntil === 'number') {
    localStorage.setItem(
      STORAGE_KEYS.loginLockedUntil,
      String(partial.loginLockedUntil)
    );
  }
  if (typeof partial.lastUpdate === 'number') {
    localStorage.setItem(STORAGE_KEYS.lastUpdate, String(partial.lastUpdate));
  }
  if (partial.autoDownloadSettings) {
    localStorage.setItem(
      STORAGE_KEYS.autoDownloadSettings,
      JSON.stringify(partial.autoDownloadSettings)
    );
  }
}

export function clearAllData() {
  localStorage.removeItem(STORAGE_KEYS.records);
  localStorage.removeItem(STORAGE_KEYS.masters);
  localStorage.removeItem(STORAGE_KEYS.users);
  localStorage.removeItem(STORAGE_KEYS.auditLogs);
  localStorage.removeItem(STORAGE_KEYS.securitySettings);
  localStorage.removeItem(STORAGE_KEYS.failedLoginAttempts);
  localStorage.removeItem(STORAGE_KEYS.loginLockedUntil);
  localStorage.removeItem(STORAGE_KEYS.lastUpdate);
}

