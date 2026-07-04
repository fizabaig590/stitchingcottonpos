import { useState } from 'react';
import { usePosStore } from '../store/usePosStore';
import type { ERPRecord } from '../store/posTypes';

type BulkMode = 'sales' | 'stock';

type UploadedRow = Omit<ERPRecord, 'id'>;

const bulkOptions: Record<
  BulkMode,
  {
    title: string;
    buttonLabel: string;
    fileName: string;
    source: string;
    recordType: 'Sale' | 'Inventory';
    csv: string;
  }
> = {
  sales: {
    title: 'Bulk Sales',
    buttonLabel: 'Download Sales Template',
    fileName: 'bulk_sales_template.csv',
    source: 'Bulk Sales',
    recordType: 'Sale',
    csv:
      'Date,Category,Customer,Article,Variant,Qty,Amount,Method,Status,Details\n' +
      '2026-05-30,Ladies,Customer,Lawn A101,Printed,1,2500,Cash,Completed,Sale detail',
  },
  stock: {
    title: 'Bulk Stock',
    buttonLabel: 'Download Stock Template',
    fileName: 'bulk_stock_template.csv',
    source: 'Bulk Stock',
    recordType: 'Inventory',
    csv:
      'Date,Category,Vendor,Article,Variant,Qty,Cost,Method,Status,Details\n' +
      '2026-05-30,Ladies,Vendor,Lawn A101,Printed,12,18000,Cash,In Stock,Opening stock',
  },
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
        cells.push(cell.trim());
        cell = '';
      } else {
        cell += char;
      }
    }
    cells.push(cell.trim());
    return cells;
  });
};

export function BulkPage() {
  const addRecord = usePosStore((s) => s.addRecord);
  const updateRecordField = usePosStore((s) => s.updateRecordField);
  const records = usePosStore((s) => s.records);
  const [mode, setMode] = useState<BulkMode>('sales');
  const [msg, setMsg] = useState('');
  const [uploadedRows, setUploadedRows] = useState<UploadedRow[]>([]);

  const option = bulkOptions[mode];

  const downloadTemplate = () => {
    const blob = new Blob([option.csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = option.fileName;
    a.click();
    URL.revokeObjectURL(url);
    setMsg(`${option.title} template downloaded.`);
  };

  const importBulk = async (file: File) => {
    setMsg('');
    setUploadedRows([]);
    const txt = await file.text();
    const rows = parseCSV(txt);
    const dataRows = rows.slice(1);
    const nextRows: UploadedRow[] = [];

    if (mode === 'stock') {
      const stockByKey = new Map<string, UploadedRow>();

      dataRows.forEach((r) => {
        if (!r.some((cell) => String(cell || '').trim())) return;
        const record: UploadedRow = {
          date: r[0] || '',
          type: option.recordType,
          category: r[1] || '',
          vendor: r[2] || '',
          article: r[3] || '',
          variant: r[4] || '',
          qty: r[5] || '',
          amount: r[6] || '',
          method: r[7] || '',
          status: r[8] || '',
          details: r[9] || '',
          source: option.source,
        };
        const key = `${record.article.trim().toLowerCase()}__${record.variant.trim().toLowerCase()}`;
        const existing = stockByKey.get(key);
        if (existing) {
          existing.qty = String((Number(existing.qty) || 0) + (Number(record.qty) || 0));
          existing.amount = String((Number(existing.amount) || 0) + (Number(record.amount) || 0));
          existing.details = [existing.details, record.details].filter(Boolean).join(' | ');
        } else {
          stockByKey.set(key, record);
        }
      });

      const existingStock = new Map(
        records
          .filter((r) => r.source === 'Manual Inventory' || r.source === 'Bulk Stock')
          .map((r) => [`${String(r.article || '').trim().toLowerCase()}__${String(r.variant || '').trim().toLowerCase()}`, r])
      );

      stockByKey.forEach((record, key) => {
        const existing = existingStock.get(key);
        if (existing) {
          updateRecordField(existing.id, 'qty', String((Number(existing.qty) || 0) + (Number(record.qty) || 0)));
          updateRecordField(existing.id, 'amount', String((Number(existing.amount) || 0) + (Number(record.amount) || 0)));
          updateRecordField(existing.id, 'date', record.date || existing.date);
          updateRecordField(existing.id, 'category', record.category || existing.category);
          updateRecordField(existing.id, 'vendor', record.vendor || existing.vendor);
          updateRecordField(existing.id, 'method', record.method || existing.method);
          updateRecordField(existing.id, 'status', record.status || existing.status);
          updateRecordField(existing.id, 'details', [existing.details, record.details].filter(Boolean).join(' | '));
          existing.qty = String((Number(existing.qty) || 0) + (Number(record.qty) || 0));
          existing.amount = String((Number(existing.amount) || 0) + (Number(record.amount) || 0));
        } else {
          addRecord(record);
        }
        nextRows.push(record);
      });

      setUploadedRows(nextRows);
      setMsg(`${nextRows.length} stock record(s) imported.`);
      return;
    }

    dataRows.forEach((r) => {
      if (!r.some((cell) => String(cell || '').trim())) return;
      const record: UploadedRow = {
        date: r[0] || '',
        type: option.recordType,
        category: r[1] || '',
        vendor: r[2] || '',
        article: r[3] || '',
        variant: r[4] || '',
        qty: r[5] || '',
        amount: r[6] || '',
        method: r[7] || '',
        status: r[8] || '',
        details: r[9] || '',
        source: option.source,
      };
      addRecord(record);
      nextRows.push(record);
    });

    setUploadedRows(nextRows);
    setMsg(`${nextRows.length} ${mode === 'sales' ? 'sale' : 'stock'} record(s) imported.`);
  };

  const visibleRecords = records
    .filter((r) => r.source === 'Bulk Sales' || r.source === 'Bulk Stock')
    .slice(-20)
    .reverse();

  return (
    <div className="page">
      <div className="panel">
        <h2>Bulk Upload</h2>
        <div className="notice">Choose Bulk Sales or Bulk Stock, download the matching CSV template, then upload the filled file.</div>

        <div className="grid bulk-upload-grid">
          <div>
            <label>Bulk Upload Type</label>
            <select
              value={mode}
              onChange={(e) => {
                setMode(e.target.value as BulkMode);
                setMsg('');
                setUploadedRows([]);
              }}
            >
              <option value="sales">Bulk Sales</option>
              <option value="stock">Bulk Stock</option>
            </select>
          </div>

          <div>
            <label>Template</label>
            <button className="btn dark-bg bulk-action-btn" onClick={downloadTemplate}>
              {option.buttonLabel}
            </button>
          </div>

          <div>
            <label>Upload CSV</label>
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
          </div>
        </div>

        <div className="notice bulk-count">Imported records: <b>{records.length}</b></div>
        {msg ? <div className="notice" style={{ marginTop: 12 }}>{msg}</div> : null}
      </div>

      {uploadedRows.length > 0 ? (
        <div className="panel">
          <h2>{option.title} Uploaded Output</h2>
          <BulkOutputTable rows={uploadedRows} />
        </div>
      ) : null}

      <div className="panel">
        <h2>Recent Bulk Records</h2>
        <BulkOutputTable rows={visibleRecords} />
      </div>
    </div>
  );
}

function BulkOutputTable({ rows }: { rows: UploadedRow[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Category</th>
            <th>Vendor/Customer</th>
            <th>Article</th>
            <th>Variant</th>
            <th>Qty</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Status</th>
            <th>Details</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, index) => (
            <tr key={`${r.source}-${r.date}-${r.article}-${index}`}>
              <td>{r.date}</td>
              <td>{r.type}</td>
              <td>{r.category}</td>
              <td>{r.vendor}</td>
              <td>{r.article}</td>
              <td>{r.variant}</td>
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
  );
}
