import React from 'react';
import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';
import { byMasterType } from './pageHelpers';

const variantOptions = ['X Small', 'Small', 'Medium', 'Large', 'X Large'];

export function CostingPage() {
  const records = usePosStore((s) => s.records);
  const masters = usePosStore((s) => s.masters);
  const addRecord = usePosStore((s) => s.addRecord);

  const cats = React.useMemo(() => {
    return Array.from(
      new Set(
        masters
          .filter((m) => m.type === 'Category' || m.type === 'Expense Category')
          .map((m) => m.name)
      )
    );
  }, [masters]);

  const methods = React.useMemo(() => byMasterType(masters, 'Method'), [masters]);
  const statuses = React.useMemo(() => byMasterType(masters, 'Status'), [masters]);
  const vendors = React.useMemo(() => byMasterType(masters, 'Vendor'), [masters]);
  const articles = React.useMemo(() => byMasterType(masters, 'Article'), [masters]);

  const [cat, setCat] = React.useState('');
  const [search, setSearch] = React.useState('');
  const [form, setForm] = React.useState({
    date: new Date().toISOString().slice(0, 10),
    category: cats[0] || 'Ladies',
    vendor: '',
    article: '',
    variant: '',
    qty: '',
    amount: '',
    method: methods[0] || 'Cash',
    status: statuses[0] || 'Completed',
    details: '',
  });
  const [msg, setMsg] = React.useState('');

  const setField = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const list = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((r) => r.type === 'Costing')
      .filter((r) => (!cat ? true : r.category === cat))
      .filter((r) => (!q ? true : JSON.stringify(r).toLowerCase().includes(q)));
  }, [records, cat, search]);

  const totals = React.useMemo(() => {
    const totalCost = list.reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const totalQty = list.reduce((s, r) => s + (Number(r.qty) || 0), 0);
    const avg = totalQty > 0 ? totalCost / totalQty : 0;
    return { totalCost, totalQty, avg, count: list.length };
  }, [list]);

  const costPerPc = React.useMemo(() => {
    const qty = Number(form.qty) || 0;
    const amount = Number(form.amount) || 0;
    return qty > 0 ? amount / qty : 0;
  }, [form.qty, form.amount]);

  const clearForm = () => {
    setForm((f) => ({
      ...f,
      date: new Date().toISOString().slice(0, 10),
      vendor: '',
      article: '',
      variant: '',
      qty: '',
      amount: '',
      details: '',
    }));
  };

  const saveCosting = () => {
    setMsg('');
    if (!form.amount && !form.qty && !form.article && !form.variant && !form.details) {
      setMsg('Fill costing fields.');
      return;
    }
    addRecord({
      ...form,
      type: 'Costing',
      source: 'Costing',
    });
    clearForm();
    setMsg('Saved');
  };

  return (
    <div className="page">
      <div className="cards">
        <div className="card">
          <div className="label">Total Costing</div>
          <div className="value orange">{Math.round(totals.totalCost).toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="label">Total Qty</div>
          <div className="value blue">{Math.round(totals.totalQty).toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="label">Average Cost / Pc</div>
          <div className="value purple">{totals.avg ? totals.avg.toFixed(2) : '0'}</div>
        </div>
        <div className="card">
          <div className="label">Costing Entries</div>
          <div className="value green">{totals.count}</div>
        </div>
      </div>

      <div className="panel">
        <h2>Costing Entry {msg ? <span className="saved">{msg}</span> : null}</h2>
        <div className="grid">
          <div><label>Date</label><input type="date" value={form.date} onChange={(e) => setField('date', e.target.value)} /></div>
          <div>
            <label>Category</label>
            <select value={form.category} onChange={(e) => setField('category', e.target.value)}>
              {cats.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label>Vendor</label>
            <input value={form.vendor} onChange={(e) => setField('vendor', e.target.value)} list="costVendorList" />
            <datalist id="costVendorList">{vendors.map((v) => <option key={v} value={v} />)}</datalist>
          </div>
          <div>
            <label>Article</label>
            <input value={form.article} onChange={(e) => setField('article', e.target.value)} list="costArticleList" />
            <datalist id="costArticleList">{articles.map((a) => <option key={a} value={a} />)}</datalist>
          </div>
          <div>
            <label>Variant</label>
            <select value={form.variant} onChange={(e) => setField('variant', e.target.value)}>
              <option value="">Select Variant</option>
              {variantOptions.map((v) => <option key={v}>{v}</option>)}
            </select>
          </div>
          <div><label>Qty</label><input type="number" value={form.qty} onChange={(e) => setField('qty', e.target.value)} /></div>
          <div><label>Total Cost</label><input type="number" value={form.amount} onChange={(e) => setField('amount', e.target.value)} /></div>
          <div><label>Cost / Pc</label><input value={costPerPc ? costPerPc.toFixed(2) : '0'} readOnly /></div>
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
        <button type="button" className="btn green-bg" onClick={saveCosting}>Save Costing</button>
        <button type="button" className="btn dark-bg" onClick={clearForm}>Clear Costing</button>
      </div>

      <div className="panel">
        <h2>📋 Costing Report</h2>
        <div className="toolbar">
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All</option>
            {cats.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search costing..." />
          <button className="btn dark-bg" type="button" onClick={() => window.print()}>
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

