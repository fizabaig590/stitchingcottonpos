import { useState } from 'react';
import { usePosStore } from '../store/usePosStore';

export function BulkPage() {
  const addRecord = usePosStore((s) => s.addRecord);
  const records = usePosStore((s) => s.records);
  const [msg, setMsg] = useState('');

  const downloadTemplate = () => {
    const csv =
      'Date,Category,Customer,Article,Qty,Amount,Method,Status,Details\n' +
      '2026-05-30,Ladies,Customer,Lawn A101,1,2500,Cash,Completed,Sale detail';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sale_bulk_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    setMsg('CSV template downloaded.');
  };

  const parseCSV = (txt: string) => {
    const lines = txt.trim().split(/\r?\n/);
    return lines.map((line) => {
      const cells: string[] = [];
      let cell = '';
      let quoted = false;
      for (let i = 0; i < line.length; i += 1) {
        const char = line[i];
        if (char === '"' && line[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else if (char === '"') {
          quoted = !quoted;
        } else if (char === ',' && !quoted) {
          cells.push(cell);
          cell = '';
        } else {
          cell += char;
        }
      }
      cells.push(cell);
      return cells;
    });
  };

  const importBulk = async (file: File) => {
    setMsg('');
    const txt = await file.text();
    const rows = parseCSV(txt);
    const dataRows = rows.slice(1);
    let imported = 0;

    dataRows.forEach((r) => {
      if (!r.some((cell) => String(cell || '').trim())) return;
      addRecord({
        date: r[0] || '',
        type: 'Sale',
        category: r[1] || '',
        vendor: r[2] || '',
        article: r[3] || '',
        qty: r[4] || '',
        amount: r[5] || '',
        method: r[6] || '',
        status: r[7] || '',
        details: r[8] || '',
        source: 'Bulk Upload',
      });
      imported += 1;
    });
    setMsg(`${imported} sale record(s) imported.`);
  };

  return (
    <div className="page">
      <div className="panel">
        <h2>Bulk Upload Sales CSV</h2>
        <div className="notice">Template download karein, CSV fill karein, upload kar ke import karein.</div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn dark-bg" onClick={downloadTemplate}>
            Download Template
          </button>

          <input
            type="file"
            accept=".csv"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              importBulk(f);
              e.currentTarget.value = '';
            }}
          />

          <div className="notice" style={{ margin: 0, padding: 0, border: 'none', background: 'transparent' }}>
            Imported records: <b>{records.length}</b>
          </div>
        </div>
        {msg ? <div className="notice" style={{ marginTop: 12 }}>{msg}</div> : null}

        <div className="table-wrap" style={{ marginTop: 16 }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Vendor/Customer</th>
                <th>Article</th>
                <th>Qty</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Details</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {records
                .filter((r) => r.source === 'Bulk Upload' || r.type === 'Sale')
                .slice(-20)
                .reverse()
                .map((r) => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td>{r.type}</td>
                    <td>{r.category}</td>
                    <td>{r.vendor}</td>
                    <td>{r.article}</td>
                    <td>{r.qty}</td>
                    <td>{r.amount}</td>
                    <td>{r.method}</td>
                    <td>{r.status}</td>
                    <td>{r.details}</td>
                    <td>{r.source}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

