export type Role = 'CEO' | 'LIMITED' | 'SALES' | 'ACCOUNT' | 'CUSTOM';

export type SecuritySettings = {
  sessionTimeoutMin: number;
  maxLoginAttempts: number;
};

export type AuditLog = {
  time: string;
  user: string;
  role: string;
  action: string;
  detail: string;
};

export type MasterType =
  | 'Vendor'
  | 'Article'
  | 'Category'
  | 'Expense Category'
  | 'Method'
  | 'Status'
  | string;

export type Master = {
  id: string;
  type: MasterType;
  name: string;
  details: string;
};

export type User = {
  id: string;
  name: string;
  role: Role;
  // blueprint uses either assignedPages or derived defaults
  assignedPages?: string[];
  // blueprint migrates to passwordHash
  passwordHash?: string;
  // legacy (before migration)
  password?: string;
};

export type RecordType =
  | 'Sale'
  | 'Purchase'
  | 'Preparing'
  | 'Costing'
  | 'Expense'
  | 'Payment'
  | 'Receivable'
  | 'Payable'
  | string;

export type ERPRecord = {
  id: string;
  date: string;
  type: RecordType;
  category: string;
  vendor: string;
  article: string;
  variant: string;
  qty: string; // blueprint stores as string-ish
  amount: string;
  method: string;
  status: string;
  details: string;
  source: string;
};

export type AutoDownloadSettings = {
  html: boolean;
  backup: boolean;
};

export type PosState = {
  records: ERPRecord[];
  masters: Master[];
  users: User[];
  auditLogs: AuditLog[];
  securitySettings: SecuritySettings;
  failedLoginAttempts: number;
  loginLockedUntil: number;
  currentUser: User | null;
  lastUpdate: number;
  autoDownloadSettings: AutoDownloadSettings;
};

