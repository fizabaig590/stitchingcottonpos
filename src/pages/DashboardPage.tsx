
import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';

export function DashboardPage() {
  const records = usePosStore((s) => s.records);

  const recent = records.slice(-10).reverse();

  const sales = records
    .filter((r) => r.type === 'Sale')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const purchases = records
    .filter((r) => r.type === 'Purchase')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const expense = records
    .filter((r) => r.type === 'Expense')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const receivable = records
    .filter((r) => r.type === 'Receivable')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const payable = records
    .filter((r) => r.type === 'Payable')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const netProfit = sales - purchases - expense;

  return (
    <div className="page active">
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


