import type { AutoDownloadSettings, Master, SecuritySettings, User } from './posTypes';

export const STORAGE_KEYS = {
  records: 'v7_records',
  masters: 'v7_masters',
  users: 'v7_users',
  auditLogs: 'v7_audit_logs',
  securitySettings: 'v7_security_settings',
  failedLoginAttempts: 'v7_failed_login_attempts',
  loginLockedUntil: 'v7_login_locked_until',
  lastUpdate: 'v7_last_update',
  autoDownloadSettings: 'v7_auto_download_settings',
} as const;

export const DEFAULT_MASTERS: Master[] = [
  { id: 'M1', type: 'Category', name: 'Ladies', details: '' },
  { id: 'M2', type: 'Category', name: 'Gents', details: '' },
  { id: 'M3', type: 'Category', name: 'Fabric', details: '' },
  { id: 'M4', type: 'Expense Category', name: 'Rent', details: '' },
  { id: 'M5', type: 'Expense Category', name: 'Salary', details: '' },
  { id: 'M6', type: 'Expense Category', name: 'Ads', details: '' },
  { id: 'M7', type: 'Method', name: 'Cash', details: '' },
  { id: 'M8', type: 'Method', name: 'Bank', details: '' },
  { id: 'M9', type: 'Method', name: 'Card', details: '' },
  { id: 'M10', type: 'Method', name: 'EasyPaisa', details: '' },
  { id: 'M11', type: 'Method', name: 'JazzCash', details: '' },
  { id: 'M12', type: 'Method', name: 'Credit', details: '' },
  { id: 'M13', type: 'Status', name: 'Completed', details: '' },
  { id: 'M14', type: 'Status', name: 'Pending', details: '' },
  { id: 'M15', type: 'Status', name: 'Partial', details: '' },
  { id: 'M16', type: 'Status', name: 'Preparing', details: '' },
  { id: 'M17', type: 'Status', name: 'Ready', details: '' },
  { id: 'M18', type: 'Status', name: 'Delivered', details: '' },
];

export const DEFAULT_USERS: User[] = [{ id: 'U1', name: 'CEO', role: 'CEO', password: '1234' }];

export const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  sessionTimeoutMin: 30,
  maxLoginAttempts: 5,
};

export const DEFAULT_AUTO_DOWNLOAD_SETTINGS: AutoDownloadSettings = {
  html: false,
  backup: false,
};

