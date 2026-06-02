import { useEffect, useState } from 'react';
import type { ERPRecord } from '../../store/posTypes';
import { usePosStore } from '../../store/usePosStore';

const header = [
  'Date',
  'Type',
  'Category',
  'Vendor/Customer',
  'Article',
  'Variant',
  'Qty',
  'Amount',
  'Method',
  'Status',
  'Details',
  'Source',
  'Action',
];

function money(v: number) {
  return Math.round(v).toLocaleString();
}

export function RecordsTable({ rows }: { rows: ERPRecord[] }) {
  const updateRecordField = usePosStore((s) => s.updateRecordField);
  const removeRecord = usePosStore((s) => s.removeRecord);
  const [editingId, setEditingId] = useState('');
  const [draft, setDraft] = useState<ERPRecord | null>(null);

  useEffect(() => {
    if (editingId && !rows.some((r) => r.id === editingId)) {
      setEditingId('');
      setDraft(null);
    }
  }, [editingId, rows]);

  const startEdit = (record: ERPRecord) => {
    setEditingId(record.id);
    setDraft({ ...record });
  };

  const setDraftField = (key: keyof ERPRecord, value: string) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  const saveEdit = () => {
    if (!draft) return;
    ([
      'date',
      'type',
      'category',
      'vendor',
      'article',
      'variant',
      'qty',
      'amount',
      'method',
      'status',
      'details',
    ] as Array<keyof ERPRecord>).forEach((key) => {
      updateRecordField(draft.id, key, draft[key]);
    });
    setEditingId('');
    setDraft(null);
  };

  const cancelEdit = () => {
    setEditingId('');
    setDraft(null);
  };

  return (
    <table className="records-table" style={{ width: '100%' }}>
      <thead>
        <tr>
          {header.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const isEditing = editingId === r.id && draft;
          const row = isEditing ? draft : r;

          return (
            <tr key={r.id}>
              <td>{isEditing ? <input value={row.date} onChange={(e) => setDraftField('date', e.target.value)} /> : r.date}</td>
              <td>{isEditing ? <input value={row.type} onChange={(e) => setDraftField('type', e.target.value)} /> : r.type}</td>
              <td>{isEditing ? <input value={row.category} onChange={(e) => setDraftField('category', e.target.value)} /> : r.category}</td>
              <td>{isEditing ? <input value={row.vendor} onChange={(e) => setDraftField('vendor', e.target.value)} /> : r.vendor}</td>
              <td>{isEditing ? <input value={row.article} onChange={(e) => setDraftField('article', e.target.value)} /> : r.article}</td>
              <td>{isEditing ? <input value={row.variant || ''} onChange={(e) => setDraftField('variant', e.target.value)} /> : r.variant}</td>
              <td>{isEditing ? <input value={row.qty} onChange={(e) => setDraftField('qty', e.target.value)} /> : r.qty}</td>
              <td>
                {isEditing ? (
                  <input
                    value={row.amount}
                    aria-label={`Amount ${money(Number(row.amount || 0))}`}
                    onChange={(e) => setDraftField('amount', e.target.value)}
                  />
                ) : (
                  money(Number(r.amount || 0))
                )}
              </td>
              <td>{isEditing ? <input value={row.method} onChange={(e) => setDraftField('method', e.target.value)} /> : r.method}</td>
              <td>{isEditing ? <input value={row.status} onChange={(e) => setDraftField('status', e.target.value)} /> : r.status}</td>
              <td>{isEditing ? <input value={row.details} onChange={(e) => setDraftField('details', e.target.value)} /> : r.details}</td>
              <td>{r.source}</td>
              <td>
                {isEditing ? (
                  <div className="row-actions">
                    <button className="smallbtn" type="button" onClick={saveEdit}>Save</button>
                    <button className="smallbtn muted" type="button" onClick={cancelEdit}>Cancel</button>
                  </div>
                ) : (
                  <div className="row-actions">
                    <button className="smallbtn" type="button" onClick={() => startEdit(r)}>Edit</button>
                    <button className="smallbtn delete" type="button" onClick={() => confirm('Delete this record?') && removeRecord(r.id)}>
                      Delete
                    </button>
                  </div>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

