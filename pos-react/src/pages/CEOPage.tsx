

import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';
import { useNavigate } from 'react-router-dom';

export function CEOPage() {
  const records = usePosStore((s) => s.records);
  const refreshFromLocalStorage = usePosStore((s) => s.refreshFromLocalStorage);
  const navigate = useNavigate();

  const recent = records.slice(-20).reverse();

  const sales = records
    .filter((r) => r.type === 'Sale')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const purchases = records
    .filter((r) => r.type === 'Purchase')
    .filter((r) => r.source !== 'Manual Inventory' && r.source !== 'Bulk Stock')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const expense = records
    .filter((r) => r.type === 'Expense')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const netProfit = sales - purchases - expense;

  return (
    <div className="page active">
      <div className="banner">👑 CEO PROFESSIONAL DASHBOARD</div>

      <div className="panel">
        <h2>⚡ CEO Quick Actions & Security</h2>
        <div className="toolbar">
          <button className="btn green-bg" type="button" onClick={() => navigate('/users')}>
            ➕ Add User
          </button>
          <button className="btn dark-bg" type="button" onClick={() => navigate('/backup')}>
            💾 Backup
          </button>
          <button className="btn orange-bg" type="button" onClick={() => window.print()}>
            🖨️ Print Report
          </button>
          <button className="btn blue-bg" type="button" id="ceoRefreshBtn" onClick={refreshFromLocalStorage}>
            🔄 Refresh CEO Data
          </button>
          <button
            className="btn red-bg"
            type="button"
            onClick={() => navigate('/changepassword')}
          >
            🔐 Change Password
          </button>
        </div>
      </div>

      <div className="cards">
        <div className="card">
          <div className="label">Sales</div>
          <div id="ceoSales" className="value green">
            {Math.round(sales)}
          </div>
        </div>
        <div className="card">
          <div className="label">Purchases</div>
          <div id="ceoPurchases" className="value orange">
            {Math.round(purchases)}
          </div>
        </div>
        <div className="card">
          <div className="label">Expense</div>
          <div id="ceoExpense" className="value red">
            {Math.round(expense)}
          </div>
        </div>
        <div className="card">
          <div className="label">Net Profit</div>
          <div id="ceoProfit" className={`value ${netProfit >= 0 ? 'green' : 'red'}`}>
            {Math.round(netProfit)}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>CEO Recent Activity</h2>
        <button className="btn dark-bg" type="button" onClick={() => window.print()}>
          Print/PDF
        </button>
        <div className="table-wrap">
          <RecordsTable rows={recent} />
        </div>
      </div>
    </div>
  );
}


