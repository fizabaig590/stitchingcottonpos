import type { Role } from '../store/posTypes';

export const recordTypes = [
  'Sale',
  'Purchase',
  'Preparing',
  'Costing',
  'Expense',
  'Payment',
  'Receivable',
  'Payable',
  'Invoice',
];

export const assignablePages = [
  'dashboard',
  'entry',
  'bulk',
  'sales',
  'purchases',
  'preparing',
  'costing',
  'expense',
  'payment',
  'receivable',
  'payable',
  'inventory',
  'invoice',
  'backup',
  'records',
  'activity',
  'reports',
  'users',
  'masters',
  'security',
  'ceo',
];

export function defaultPagesForRole(role: Role) {
  if (role === 'CEO') {
    return [
      'dashboard',
      'ceo',
      'changepassword',
      'security',
      'users',
      'masters',
      'entry',
      'bulk',
      'sales',
      'purchases',
      'preparing',
      'costing',
      'expense',
      'payment',
      'receivable',
      'payable',
      'inventory',
      'invoice',
      'backup',
      'records',
      'activity',
      'reports',
    ];
  }
  if (role === 'SALES') return ['dashboard', 'entry', 'bulk', 'sales', 'invoice'];
  if (role === 'ACCOUNT') return ['dashboard', 'expense', 'payment', 'receivable', 'payable', 'invoice'];
  return ['dashboard', 'entry', 'bulk', 'sales', 'purchases', 'preparing', 'costing', 'expense', 'payment', 'receivable', 'payable', 'invoice'];
}

export function money(value: number | string) {
  return Math.round(Number(value) || 0).toLocaleString();
}

export function byMasterType(masters: { type: string; name: string }[], type: string) {
  return Array.from(new Set(masters.filter((m) => m.type === type).map((m) => m.name)));
}
