import React from 'react';
import { usePosStore } from '../store/usePosStore';

const money = (v: number) => Math.round(v).toLocaleString();

export function ReportsPage() {
  const records = usePosStore((s) => s.records);
  const refreshFromLocalStorage = usePosStore((s) => s.refreshFromLocalStorage);
  const [msg, setMsg] = React.useState('');

  const totals = React.useMemo(() => {
    const sum = (t: string) => records.filter((r) => r.type === t).reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const sales = sum('Sale');
    const purchases = sum('Purchase');
    const expenses = sum('Expense');
    const costing = sum('Costing');
    const profit = sales - purchases - expenses - costing;
    return { sales, purchases, expenses, costing, profit };
  }, [records]);

  const exportSummary = () => {
    const rows = [
      ['Metric', 'Amount'],
      ['Total Sales', totals.sales],
      ['Total Purchases', totals.purchases],
      ['Total Expenses', totals.expenses],
      ['Total Costing', totals.costing],
      ['Net Profit', totals.profit],
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'business-summary.csv';
    a.click();
    URL.revokeObjectURL(url);
    setMsg('Summary CSV exported.');
  };

  const refreshReports = () => {
    refreshFromLocalStorage();
    setMsg('Reports refreshed.');
  };

  return (
    <div className="page">
      <div className="banner">📑 BUSINESS REPORTS CENTER</div>

      <div className="cards">
        <div className="card">
          <div className="label">Total Sales</div>
          <div id="reportSales" className="value green">{money(totals.sales)}</div>
        </div>
        <div className="card">
          <div className="label">Total Purchases</div>
          <div id="reportPurchases" className="value orange">{money(totals.purchases)}</div>
        </div>
        <div className="card">
          <div className="label">Total Expenses</div>
          <div id="reportExpenses" className="value red">{money(totals.expenses)}</div>
        </div>
        <div className="card">
          <div className="label">Net Profit</div>
          <div id="reportProfit" className="value blue">{money(totals.profit)}</div>
        </div>
      </div>

      <div className="panel">
        <h2>🖨️ Print Reports</h2>
        <div className="toolbar">
          <button className="btn green-bg" type="button" onClick={() => window.print()}>
            Print Sales Report
          </button>
          <button className="btn orange-bg" type="button" onClick={() => window.print()}>
            Print Purchase Report
          </button>
          <button className="btn red-bg" type="button" onClick={() => window.print()}>
            Print Expense Report
          </button>
          <button className="btn dark-bg" type="button" onClick={() => window.print()}>
            Print P&L Report
          </button>
          <button className="btn blue-bg" type="button" onClick={() => window.print()}>
            Print Full Dashboard
          </button>
          <button className="btn green-bg" type="button" onClick={exportSummary}>
            Export Summary CSV
          </button>
          <button className="btn dark-bg" type="button" onClick={refreshReports}>
            🔄 Refresh Reports
          </button>
        </div>
        {msg ? <div className="notice">{msg}</div> : null}
      </div>
    </div>
  );
}

