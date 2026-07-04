import React from 'react';
import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';

type RecordLike = {
  date: string;
  type: string;
  category: string;
  vendor: string;
  article: string;
  variant: string;
  qty: string;
  amount: string;
  method: string;
  status: string;
  details: string;
  source: string;
};







export function RecordsPage() {

  const records = usePosStore((s) => s.records);
  const [type, setType] = React.useState('');
  const [q, setQ] = React.useState('');

  const list = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    return records.filter((r) => {
      if (type && r.type !== type) return false;
      if (s && !JSON.stringify(r).toLowerCase().includes(s)) return false;
      return true;
    });
  }, [records, type, q]);

  const exportCSV = () => {
    const h = ['date', 'type', 'category', 'vendor', 'article', 'variant', 'qty', 'amount', 'method', 'status', 'details', 'source'];
    const csv = [h]
      .concat(
        list.map((r) =>
          h.map((k) => {
            const key = k as keyof RecordLike;
            return (r as unknown as RecordLike)[key] ?? '';
          })
        )
      )

      .map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'records.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="panel">
        <h2>All Records</h2>
        <div className="toolbar">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All Types</option>
            <option value="Sale">Sale</option>
            <option value="Purchase">Purchase</option>
            <option value="Preparing">Preparing</option>
            <option value="Costing">Costing</option>
            <option value="Expense">Expense</option>
            <option value="Payment">Payment</option>
            <option value="Receivable">Receivable</option>
            <option value="Payable">Payable</option>
          </select>
          <input value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn dark-bg" type="button" onClick={exportCSV}>
            Export CSV
          </button>
          <button className="btn blue-bg" type="button" onClick={() => { setType(''); setQ(''); }}>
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

