import React from 'react';
import { usePosStore } from '../store/usePosStore';
import type { RecordType } from '../store/posTypes';
import { byMasterType, recordTypes } from './pageHelpers';

export function EntryPage() {
  const masters = usePosStore((s) => s.masters);
  const addRecord = usePosStore((s) => s.addRecord);
  const categories = React.useMemo(() => [...byMasterType(masters, 'Category'), ...byMasterType(masters, 'Expense Category')], [masters]);
  const methods = React.useMemo(() => byMasterType(masters, 'Method'), [masters]);
  const statuses = React.useMemo(() => byMasterType(masters, 'Status'), [masters]);
  const articles = React.useMemo(() => byMasterType(masters, 'Article'), [masters]);
  const vendors = React.useMemo(() => byMasterType(masters, 'Vendor'), [masters]);

  const [form, setForm] = React.useState({
    date: new Date().toISOString().slice(0, 10),
    type: 'Sale' as RecordType,
    category: categories[0] || 'Ladies',
    vendor: '',
    article: '',
    qty: '',
    amount: '',
    method: methods[0] || 'Cash',
    status: statuses[0] || 'Completed',
    details: '',
  });
  const [msg, setMsg] = React.useState('');

  const setField = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const clear = () => setForm((f) => ({ ...f, date: new Date().toISOString().slice(0, 10), vendor: '', article: '', qty: '', amount: '', details: '' }));
  const save = () => {
    if (!form.amount && !form.vendor && !form.article && !form.details) {
      setMsg('Fill fields.');
      return;
    }
    addRecord(form);
    clear();
    setMsg('Saved');
  };

  return (
    <div className="page active">
      <div className="banner">➕ DATA ENTRY</div>
      <div className="panel">
        <h2>Data Entry {msg ? <span className="saved">{msg}</span> : null}</h2>
        <div className="grid">
          <div><label>Date</label><input type="date" value={form.date} onChange={(e) => setField('date', e.target.value)} /></div>
          <div>
            <label>Type</label>
            <select value={form.type} onChange={(e) => setField('type', e.target.value)}>
              {recordTypes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label>Category</label>
            <select value={form.category} onChange={(e) => setField('category', e.target.value)}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label>Vendor / Customer</label>
            <input value={form.vendor} onChange={(e) => setField('vendor', e.target.value)} list="vendorList" />
            <datalist id="vendorList">{vendors.map((v) => <option key={v} value={v} />)}</datalist>
          </div>
          <div>
            <label>Article</label>
            <input value={form.article} onChange={(e) => setField('article', e.target.value)} list="articleList" />
            <datalist id="articleList">{articles.map((a) => <option key={a} value={a} />)}</datalist>
          </div>
          <div><label>Qty</label><input type="number" value={form.qty} onChange={(e) => setField('qty', e.target.value)} /></div>
          <div><label>Amount</label><input type="number" value={form.amount} onChange={(e) => setField('amount', e.target.value)} /></div>
          <div>
            <label>Method</label>
            <select value={form.method} onChange={(e) => setField('method', e.target.value)}>
              {methods.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label>Status</label>
            <select value={form.status} onChange={(e) => setField('status', e.target.value)}>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><label>Details</label><textarea value={form.details} onChange={(e) => setField('details', e.target.value)} /></div>
        </div>
        <button className="btn green-bg" type="button" onClick={save}>Save Entry</button>
        <button className="btn dark-bg" type="button" onClick={clear}>Clear</button>
      </div>
    </div>
  );
}

