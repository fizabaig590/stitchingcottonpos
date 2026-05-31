# TODO - Port HTML ERP (FINAL_V40_FILE_UPDATE_FIXED (2).html) to React app

## Step 1: Repo scan (manual via list/read)
- [x] Read HTML file to understand sections/behavior (done earlier)
- [x] Read current React pages/components/store files
- [x] List `pos-react/src/pages`, `components`, `store` to understand what exists

## Step 2: Implement navigation + routes parity
- [x]

  - bulk, sales, purchases, preparing, costing, expense, payment, receivable, payable,
    inventory, invoice, backup, activity, records, reports
- [ ] Update `pos-react/src/components/layout/AppLayout.tsx` to include sidebar buttons for: bulk, sales, purchases, preparing, costing, expense, payment, receivable, payable, inventory, invoice, backup, activity, records, reports
- [ ] Ensure role/page-access filtering matches HTML behavior

## Step 3: Implement missing page UIs (full functional parity)
- [ ] Update `pos-react/src/pages/UsersPage.tsx` to match HTML Users UI + add/remove user (inline editable table + assign pages)
- [ ] Update `pos-react/src/pages/SecurityPage.tsx` to match HTML Security UI (settings + audit logs + guide)
- [ ] Update `pos-react/src/pages/DashboardPage.tsx` to match HTML Dashboard cards + recent entries table
- [ ] Create pages and implement full parity (remaining modules): Bulk, Sales, Purchases, Preparing, Costing, Expense, Payment, Receivable, Payable, Inventory, Invoice, Backup, Activity, Records, Reports
  - `BulkPage.tsx`
  - `SalesPage.tsx`
  - `PurchasesPage.tsx`
  - `PreparingPage.tsx`
  - `CostingPage.tsx`
  - `ExpensePage.tsx`
  - `PaymentPage.tsx`
  - `ReceivablePage.tsx`
  - `PayablePage.tsx`
  - `InventoryPage.tsx`
  - `InvoicePage.tsx`
  - `BackupPage.tsx`
  - `ActivityPage.tsx`
  - `RecordsPage.tsx`
  - `ReportsPage.tsx`

## Step 4: Store/business logic parity
- [ ] Extend `usePosStore.ts` and/or types/storage to support:
  - section-specific totals and table rendering
  - CSV bulk template download + CSV import
  - invoice record selection + auto-fill + print
  - records export CSV
  - backup export/download and import/restore UI wiring
  - report/print mode wiring

## Step 5: Styling parity
- [ ] Update `pos-react/src/styles/global.css` to match HTML layout + print media rules

## Step 6: Testing
- [ ] Run dev/build and verify key flows:
  - login lock/session timeout/audit logs
  - users add/remove
  - masters add/remove (if required)
  - bulk import
  - invoice filter/load + print
  - backup export/import
  - audit search/clear

