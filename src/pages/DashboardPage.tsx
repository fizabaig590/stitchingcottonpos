import React from 'react';
import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';

type DashboardPeriod = 'all' | 'weekly' | 'monthly' | 'yearly';

function isInPeriod(dateText: string, period: DashboardPeriod) {
  if (period === 'all') return true;
  const date = new Date(dateText);
  if (Number.isNaN(date.getTime())) return false;

  const now = new Date();
  if (period === 'weekly') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);
    return date >= start && date <= now;
  }
  if (period === 'monthly') {
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }
  return date.getFullYear() === now.getFullYear();
}

export function DashboardPage() {
  const records = usePosStore((s) => s.records);
  const [period, setPeriod] = React.useState<DashboardPeriod>('all');

  const filteredRecords = React.useMemo(
    () => records.filter((r) => isInPeriod(r.date, period)),
    [records, period]
  );

  const recent = filteredRecords.slice(-10).reverse();

  const sales = filteredRecords
    .filter((r) => r.type === 'Sale')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const purchases = filteredRecords
    .filter((r) => r.type === 'Purchase')
    .filter((r) => r.source !== 'Manual Inventory' && r.source !== 'Bulk Stock')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const expense = filteredRecords
    .filter((r) => r.type === 'Expense')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const receivable = filteredRecords
    .filter((r) => r.type === 'Receivable')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const payable = filteredRecords
    .filter((r) => r.type === 'Payable')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const netProfit = sales - purchases - expense;

  return (
    <div className="page active">
      <div className="panel">
        <div className="toolbar">
          <select value={period} onChange={(e) => setPeriod(e.target.value as DashboardPeriod)}>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
            <option value="all">All Amount</option>
          </select>
        </div>
      </div>

      <div className="cards">
        <div className="card">
          <div className="label">Sales</div>
          <div id="dashSales" className="value green">
            {Math.round(sales)}
          </div>
        </div>
        <div className="card">
          <div className="label">Purchases</div>
          <div id="dashPurchases" className="value orange">
            {Math.round(purchases)}
          </div>
        </div>
        <div className="card">
          <div className="label">Expense</div>
          <div id="dashExpense" className="value red">
            {Math.round(expense)}
          </div>
        </div>
        <div className="card">
          <div className="label">Receivable</div>
          <div id="dashReceivable" className="value blue">
            {Math.round(receivable)}
          </div>
        </div>
        <div className="card">
          <div className="label">Payable</div>
          <div id="dashPayable" className="value red">
            {Math.round(payable)}
          </div>
        </div>
        <div className="card">
          <div className="label">Net P&amp;L</div>
          <div id="dashProfit" className={`value ${netProfit >= 0 ? 'green' : 'red'}`}>
            {Math.round(netProfit)}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Recent Entries</h2>

        <div className="entry-tiles">
          {recent.map((r) => {
            const amountNum = Number(r.amount || 0);
            const amountLabel = Math.round(amountNum).toLocaleString();

            const typeColorClass =
              r.type === 'Sale'
                ? 'green'
                : r.type === 'Purchase'
                  ? 'orange'
                  : r.type === 'Expense'
                    ? 'red'
                    : r.type === 'Receivable'
                      ? 'blue'
                      : r.type === 'Payable'
                        ? 'red'
                        : 'purple';

            return (
              <div key={r.id} className="entry-tile">
                <div className="entry-row">
                  <span className="entry-date">{r.date}</span>
                  <span className={`entry-type-badge ${typeColorClass}`}>{r.type}</span>
                </div>
                <div className="entry-row">
                  <div className="entry-main">
                    <div className="entry-title">{r.vendor || r.article || '-'}</div>
                    <div className="entry-sub">{r.article || r.category || '-'}</div>
                  </div>
                </div>
                <div className="entry-row entry-row-bottom">
                  <div className={`entry-amount ${typeColorClass}`}>₦{amountLabel}</div>
                  <div className="entry-status">{r.status || '-'}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="table-wrap">
          <RecordsTable rows={recent} />
        </div>
      </div>
    </div>
  );
}


