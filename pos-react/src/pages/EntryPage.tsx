import React from 'react';
import { usePosStore } from '../store/usePosStore';
import type { RecordType } from '../store/posTypes';
import { byMasterType } from './pageHelpers';

type FormKey =
  | 'date'
  | 'category'
  | 'vendor'
  | 'article'
  | 'variant'
  | 'qty'
  | 'amount'
  | 'method'
  | 'status'
  | 'details';

type EntrySection = {
  id: string;
  label: string;
  saveLabel: string;
  recordType: RecordType;
  source: string;
  fields: FormKey[];
};

const entrySections: EntrySection[] = [
  {
    id: 'sale',
    label: 'Sale Sheet',
    saveLabel: 'Sale Sheet',
    recordType: 'Sale',
    source: 'Manual',
    fields: ['date', 'category', 'vendor', 'article', 'variant', 'qty', 'amount', 'method', 'status', 'details'],
  },
  {
    id: 'purchase',
    label: 'Purchases',
    saveLabel: 'Purchases',
    recordType: 'Purchase',
    source: 'Manual',
    fields: ['date', 'category', 'vendor', 'article', 'variant', 'qty', 'amount', 'method', 'status', 'details'],
  },
  {
    id: 'preparing',
    label: 'Preparing',
    saveLabel: 'Preparing',
    recordType: 'Preparing',
    source: 'Manual',
    fields: ['date', 'category', 'vendor', 'article', 'variant', 'qty', 'amount', 'status', 'details'],
  },
  {
    id: 'expense',
    label: 'Expense',
    saveLabel: 'Expense',
    recordType: 'Expense',
    source: 'Manual',
    fields: ['date', 'category', 'vendor', 'amount', 'method', 'status', 'details'],
  },
  {
    id: 'payment',
    label: 'Payment',
    saveLabel: 'Payment',
    recordType: 'Payment',
    source: 'Manual',
    fields: ['date', 'vendor', 'amount', 'method', 'status', 'details'],
  },
  {
    id: 'payable',
    label: 'Payable',
    saveLabel: 'Payable',
    recordType: 'Payable',
    source: 'Manual',
    fields: ['date', 'vendor', 'amount', 'method', 'status', 'details'],
  },
  {
    id: 'receivable',
    label: 'Receivable',
    saveLabel: 'Receivable',
    recordType: 'Receivable',
    source: 'Manual',
    fields: ['date', 'vendor', 'amount', 'method', 'status', 'details'],
  },
  {
    id: 'inventory',
    label: 'Inventory / Stock',
    saveLabel: 'Inventory',
    recordType: 'Purchase',
    source: 'Manual Inventory',
    fields: ['date', 'category', 'vendor', 'article', 'variant', 'qty', 'amount', 'status', 'details'],
  },
  {
    id: 'invoice',
    label: 'Invoice Record',
    saveLabel: 'Invoice Record',
    recordType: 'Invoice',
    source: 'Manual Invoice',
    fields: ['date', 'vendor', 'article', 'variant', 'qty', 'amount', 'status', 'details'],
  },
];

const fieldLabels: Record<FormKey, string> = {
  date: 'Date',
  category: 'Category',
  vendor: 'Vendor / Customer',
  article: 'Article',
  variant: 'Variant',
  qty: 'Qty',
  amount: 'Amount',
  method: 'Method',
  status: 'Status',
  details: 'Details',
};

const variantOptions = ['X Small', 'Small', 'Medium', 'Large', 'X Large'];

export function EntryPage() {
  const records = usePosStore((s) => s.records);
  const masters = usePosStore((s) => s.masters);
  const addRecord = usePosStore((s) => s.addRecord);
  const categories = React.useMemo(() => [...byMasterType(masters, 'Category'), ...byMasterType(masters, 'Expense Category')], [masters]);
  const methods = React.useMemo(() => byMasterType(masters, 'Method'), [masters]);
  const statuses = React.useMemo(() => byMasterType(masters, 'Status'), [masters]);
  const articles = React.useMemo(() => byMasterType(masters, 'Article'), [masters]);
  const vendors = React.useMemo(() => byMasterType(masters, 'Vendor'), [masters]);
  const [sectionId, setSectionId] = React.useState(entrySections[0].id);
  const section = React.useMemo(
    () => entrySections.find((item) => item.id === sectionId) || entrySections[0],
    [sectionId]
  );

  const [form, setForm] = React.useState({
    date: new Date().toISOString().slice(0, 10),
    category: categories[0] || 'Ladies',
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

  const setField = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const clear = () => setForm((f) => ({ ...f, date: new Date().toISOString().slice(0, 10), vendor: '', article: '', variant: '', qty: '', amount: '', details: '' }));
  const costingAmountForPreparing = React.useMemo(() => {
    if (section.id !== 'preparing' || !form.article || !form.qty) return '';
    const latestCosting = [...records].reverse().find((r) => {
      if (r.type !== 'Costing' || r.article !== form.article) return false;
      return form.variant ? r.variant === form.variant : true;
    });
    if (!latestCosting) return '';
    const costQty = Number(latestCosting.qty) || 1;
    const totalCost = Number(latestCosting.amount) || 0;
    const preparingQty = Number(form.qty) || 0;
    if (!totalCost || !preparingQty) return '';
    return String(Math.round((totalCost / costQty) * preparingQty));
  }, [form.article, form.qty, form.variant, records, section.id]);

  React.useEffect(() => {
    if (section.id !== 'preparing' || !costingAmountForPreparing) return;
    setForm((current) => (
      current.amount === costingAmountForPreparing
        ? current
        : { ...current, amount: costingAmountForPreparing }
    ));
  }, [costingAmountForPreparing, section.id]);

  const changeSection = (value: string) => {
    setSectionId(value);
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
    setMsg('');
  };
  const save = () => {
    if (!form.amount && !form.vendor && !form.article && !form.variant && !form.details) {
      setMsg('Fill fields.');
      return;
    }
    if (section.id === 'purchase') {
      addRecord({
        ...form,
        type: 'Payable',
        source: 'Manual Purchase',
        details: `Purchase payable: ${form.details}`,
      });
      addRecord({
        ...form,
        type: 'Receivable',
        source: 'Manual Purchase',
        details: `Purchase receivable: ${form.details}`,
      });
    } else {
      addRecord({
        ...form,
        type: section.recordType,
        source: section.source,
      });
    }
    clear();
    setMsg(`${section.saveLabel} saved`);
  };

  const renderField = (field: FormKey) => {
    if (field === 'date') {
      return <input type="date" value={form.date} onChange={(e) => setField('date', e.target.value)} />;
    }
    if (field === 'category') {
      return (
        <select value={form.category} onChange={(e) => setField('category', e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      );
    }
    if (field === 'vendor') {
      return (
        <>
          <input value={form.vendor} onChange={(e) => setField('vendor', e.target.value)} list="vendorList" />
          <datalist id="vendorList">{vendors.map((v) => <option key={v} value={v} />)}</datalist>
        </>
      );
    }
    if (field === 'article') {
      return (
        <select value={form.article} onChange={(e) => setField('article', e.target.value)}>
          <option value="">Select Article</option>
          {articles.map((a) => <option key={a}>{a}</option>)}
        </select>
      );
    }
    if (field === 'variant') {
      return (
        <select value={form.variant} onChange={(e) => setField('variant', e.target.value)}>
          <option value="">Select Variant</option>
          {variantOptions.map((v) => <option key={v}>{v}</option>)}
        </select>
      );
    }
    if (field === 'qty') return <input type="number" value={form.qty} onChange={(e) => setField('qty', e.target.value)} />;
    if (field === 'amount') return <input type="number" value={form.amount} onChange={(e) => setField('amount', e.target.value)} />;
    if (field === 'method') {
      return (
        <select value={form.method} onChange={(e) => setField('method', e.target.value)}>
          {methods.map((m) => <option key={m}>{m}</option>)}
        </select>
      );
    }
    if (field === 'status') {
      return (
        <select value={form.status} onChange={(e) => setField('status', e.target.value)}>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
      );
    }
    return <textarea value={form.details} onChange={(e) => setField('details', e.target.value)} />;
  };

  return (
    <div className="page active">
      <div className="banner">➕ DATA ENTRY</div>
      <div className="panel">
        <h2>Data Entry {msg ? <span className="saved">{msg}</span> : null}</h2>
        <div className="notice entry-section-notice">Select a section, then enter only the fields used by that section.</div>
        <div className="grid">
          <div>
            <label>Enter Data In</label>
            <select value={sectionId} onChange={(e) => changeSection(e.target.value)}>
              {entrySections.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </div>
          {section.fields.map((field) => (
            <div key={field}>
              <label>{fieldLabels[field]}</label>
              {renderField(field)}
            </div>
          ))}
        </div>
        <button className="btn green-bg" type="button" onClick={save}>Save {section.saveLabel}</button>
        <button className="btn dark-bg" type="button" onClick={clear}>Clear</button>
      </div>
    </div>
  );
}

