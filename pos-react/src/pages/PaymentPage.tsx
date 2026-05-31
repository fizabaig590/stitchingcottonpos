import React from 'react';
import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';

export function PaymentPage() {
  const records = usePosStore((s) => s.records);
  const masters = usePosStore((s) => s.masters);
  const [search, setSearch] = React.useState('');
  const [cat, setCat] = React.useState('');

  const cats = React.useMemo(() => {
    const set = new Set(
      masters.filter((m) => m.type === 'Category' || m.type === 'Expense Category').map((m) => m.name)
    );
    return Array.from(set);
  }, [masters]);

  const list = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((r) => r.type === 'Payment')
      .filter((r) => (!cat ? true : r.category === cat))
      .filter((r) => (!q ? true : JSON.stringify(r).toLowerCase().includes(q)));
  }, [records, search, cat]);

  const total = React.useMemo(
    () => list.reduce((s, r) => s + (Number(r.amount) || 0), 0),
    [list]
  );

  return (
    <div className="page">
      <div className="cards">
        <div className="card">
          <div className="label">Total Payment</div>
          <div id="paymentTotal" className="value purple">
            {Math.round(total).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Payment</h2>
        <div className="toolbar">
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All Category</option>
            {cats.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search payment..." />
          <button className="btn blue-bg" type="button" onClick={() => window.print()}>
            Print/PDF
          </button>
          <button className="btn blue-bg" type="button" onClick={() => { setSearch(''); setCat(''); }}>
            🔄 Refresh
          </button>
        </div>

        <div className="table-wrap">
          <RecordsTable rows={list} />
        </div>
      </div>
    </div>
  );
}

