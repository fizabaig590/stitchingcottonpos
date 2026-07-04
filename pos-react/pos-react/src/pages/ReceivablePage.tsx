import React from 'react';
import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';

export function ReceivablePage() {
  const records = usePosStore((s) => s.records);
  const [search, setSearch] = React.useState('');

  const list = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((r) => r.type === 'Receivable')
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
          <div className="label">Total Receivable</div>
          <div id="receivableTotal" className="value blue">
            {Math.round(total).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Receivable</h2>
        <div className="toolbar">
          <input id="receivableSearch" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search receivable..." />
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

