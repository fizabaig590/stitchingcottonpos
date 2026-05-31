import React from 'react';
import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';

export function PayablePage() {
  const records = usePosStore((s) => s.records);
  const [search, setSearch] = React.useState('');

  const list = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((r) => r.type === 'Payable')
      .filter((r) => (!q ? true : JSON.stringify(r).toLowerCase().includes(q)));
  }, [records, search]);

  const total = React.useMemo(
    () => list.reduce((s, r) => s + (Number(r.amount) || 0), 0),
    [list]
  );

  return (
    <div className="page">
      <div className="cards">
        <div className="card">
          <div className="label">Total Payable</div>
          <div id="payableTotal" className="value red">
            {Math.round(total).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Payable</h2>
        <div className="toolbar">
          <input id="payableSearch" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search payable..." />
          <button className="btn blue-bg" type="button" onClick={() => window.print()}>
            Print/PDF
          </button>
          <button className="btn blue-bg" type="button" onClick={() => setSearch('')}>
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

