import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { usePosStore } from './store/usePosStore';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CEOPage } from './pages/CEOPage';
import { SecurityPage } from './pages/SecurityPage';
import { UsersPage } from './pages/UsersPage';
import { MastersPage } from './pages/MastersPage';
import { EntryPage } from './pages/EntryPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { BulkPage } from './pages/BulkPage';
import { SalesPage } from './pages/SalesPage';
import { PurchasesPage } from './pages/PurchasesPage';
import { PreparingPage } from './pages/PreparingPage';
import { CostingPage } from './pages/CostingPage';
import { ExpensePage } from './pages/ExpensePage';
import { PaymentPage } from './pages/PaymentPage';
import { ReceivablePage } from './pages/ReceivablePage';
import { PayablePage } from './pages/PayablePage';
import { InventoryPage } from './pages/InventoryPage';
import { InvoicePage } from './pages/InvoicePage';
import { BackupPage } from './pages/BackupPage';
import { ActivityPage } from './pages/ActivityPage';
import { RecordsPage } from './pages/RecordsPage';
import { ReportsPage } from './pages/ReportsPage';
import { defaultPagesForRole } from './pages/pageHelpers';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const currentUser = usePosStore((s) => s.currentUser);
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const RequireCEO = ({ children }: { children: React.ReactNode }) => {
  const currentUser = usePosStore((s) => s.currentUser);
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== 'CEO') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

const RequirePageAccess = ({
  page,
  children,
}: {
  page: string;
  children: React.ReactNode;
}) => {
  const currentUser = usePosStore((s) => s.currentUser);
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'CEO') return <>{children}</>;
  const pages = currentUser.assignedPages || defaultPagesForRole(currentUser.role);
  if (!pages.includes(page)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="ceo" element={<RequirePageAccess page="ceo"><CEOPage /></RequirePageAccess>} />
        <Route
          path="changepassword"
          element={
            <RequireCEO>
              <ChangePasswordPage />
            </RequireCEO>
          }
        />

        <Route
          path="security"
          element={
            <RequireCEO>
              <SecurityPage />
            </RequireCEO>
          }
        />

        <Route
          path="users"
          element={
            <RequirePageAccess page="users">
              <UsersPage />
            </RequirePageAccess>
          }
        />
        <Route
          path="masters"
          element={
            <RequirePageAccess page="masters">
              <MastersPage />
            </RequirePageAccess>
          }
        />
        <Route
          path="entry"
          element={
            <RequirePageAccess page="entry">
              <EntryPage />
            </RequirePageAccess>
          }
        />
        <Route path="bulk" element={<RequirePageAccess page="bulk"><BulkPage /></RequirePageAccess>} />
        <Route path="sales" element={<RequirePageAccess page="sales"><SalesPage /></RequirePageAccess>} />
        <Route path="purchases" element={<RequirePageAccess page="purchases"><PurchasesPage /></RequirePageAccess>} />
        <Route path="preparing" element={<RequirePageAccess page="preparing"><PreparingPage /></RequirePageAccess>} />
        <Route path="costing" element={<RequirePageAccess page="costing"><CostingPage /></RequirePageAccess>} />
        <Route path="expense" element={<RequirePageAccess page="expense"><ExpensePage /></RequirePageAccess>} />
        <Route path="payment" element={<RequirePageAccess page="payment"><PaymentPage /></RequirePageAccess>} />
        <Route path="receivable" element={<RequirePageAccess page="receivable"><ReceivablePage /></RequirePageAccess>} />
        <Route path="payable" element={<RequirePageAccess page="payable"><PayablePage /></RequirePageAccess>} />
        <Route path="inventory" element={<RequirePageAccess page="inventory"><InventoryPage /></RequirePageAccess>} />
        <Route path="invoice" element={<RequirePageAccess page="invoice"><InvoicePage /></RequirePageAccess>} />
        <Route path="backup" element={<RequirePageAccess page="backup"><BackupPage /></RequirePageAccess>} />
        <Route path="records" element={<RequirePageAccess page="records"><RecordsPage /></RequirePageAccess>} />
        <Route path="activity" element={<RequirePageAccess page="activity"><ActivityPage /></RequirePageAccess>} />
        <Route path="reports" element={<RequirePageAccess page="reports"><ReportsPage /></RequirePageAccess>} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
