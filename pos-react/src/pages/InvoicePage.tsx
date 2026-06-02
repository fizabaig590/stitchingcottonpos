import React from 'react';
import { usePosStore } from '../store/usePosStore';

type AnyRecord = { type: string; vendor?: string; article?: string; variant?: string; qty?: string; amount?: string; date?: string; status?: string };

function invoiceLabel(r: AnyRecord | null) {

  if (!r) return 'Invoice';
  if (r.type === 'Invoice') return 'Invoice Record';
  if (r.type === 'Purchase') return 'Purchase Invoice';
  if (r.type === 'Sale') return 'Sale Invoice';
  if (r.type === 'Payable' || r.type === 'Payment') return 'Vendor Invoice';
  return 'Invoice';
}

export function InvoicePage() {
  const records = usePosStore((s) => s.records);
  const [invoiceType, setInvoiceType] = React.useState<'Sale' | 'Purchase' | 'Vendor' | 'Invoice' | ''>('Sale');
  const [q, setQ] = React.useState('');
  const [selectedId, setSelectedId] = React.useState('');
  const [msg, setMsg] = React.useState('');
  const [invoice, setInvoice] = React.useState({
    companyName: 'Stitching Cotton',
    companyPhone: '',
    companyAddress: '',
    customer: '',
    invoiceNo: 'INV-001',
    article: '',
    variant: '',
    qty: '',
    amount: '',
  });

  const invoiceRecords = React.useMemo(() => {
    const allowed = ['Sale', 'Purchase', 'Invoice'];
    return records.filter((r) => {
      if (invoiceType === 'Vendor') return r.vendor && ['Purchase', 'Payable', 'Payment'].includes(r.type);
      if (invoiceType === '') return (allowed.includes(r.type) || !!r.vendor);
      return r.type === invoiceType;
    });
  }, [records, invoiceType]);

  const filtered = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return invoiceRecords;
    return invoiceRecords.filter((r) => JSON.stringify(r).toLowerCase().includes(s));
  }, [invoiceRecords, q]);

  const selected = React.useMemo(() => {
    if (!selectedId) return null;
    return records.find((x) => x.id === selectedId) || null;
  }, [records, selectedId]);

  const fillFromRecord = (id: string) => {
    const rec = records.find((x) => x.id === id);
    if (!rec) return;
    const prefix = rec.type === 'Purchase' ? 'PINV-' : rec.type === 'Sale' ? 'SINV-' : 'VINV-';
    setSelectedId(rec.id);
    setInvoice((current) => ({
      ...current,
      customer: rec.vendor || '',
      invoiceNo: `${prefix}${String(Date.now()).slice(-6)}`,
      article: rec.article || '',
      variant: rec.variant || '',
      qty: rec.qty || '',
      amount: rec.amount || '',
    }));
    setMsg('Invoice loaded.');
  };

  const handleApply = () => {
    setMsg('');
    if (!selectedId) {
      setMsg('Select an invoice record first.');
      return;
    }
    fillFromRecord(selectedId);
  };

  const clearInvoice = () => {
    setQ('');
    setSelectedId('');
    setMsg('');
    setInvoice((current) => ({
      ...current,
      customer: '',
      invoiceNo: 'INV-001',
      article: '',
      variant: '',
      qty: '',
      amount: '',
    }));
  };

  return (
    <div className="page">
      <div className="panel">
        <h2>🔎 Invoice Print Filter</h2>
        <div className="notice">Sale, Purchase aur Vendor invoice records se filter kar ke invoice auto fill karein.</div>

        <div className="grid">
          <div>
            <label>Invoice Type</label>
            <select
              value={invoiceType}
              onChange={(e) => setInvoiceType(e.target.value as 'Sale' | 'Purchase' | 'Vendor' | 'Invoice' | '')}
              id="invoiceTypeFilter"
            >
              <option value="Sale">Sale Invoice</option>
              <option value="Purchase">Purchase Invoice</option>
              <option value="Vendor">Vendor Invoice</option>
              <option value="Invoice">Invoice Record</option>
              <option value="">All Invoices</option>
            </select>
          </div>

          <div>
            <label>Search Customer / Vendor / Article / Details</label>
            <input id="invoiceRecordFilter" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search invoice record..." />
          </div>

          <div>
            <label>Select Invoice Record</label>
            <select
              id="invoiceRecordSelect"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              <option value="">Select Invoice Record</option>
              {filtered.map((r) => (
                <option key={r.id} value={r.id}>
                  {invoiceLabel(r)} | {r.date || ''} | {r.vendor || 'Party'} | {r.article || 'Article'} | {r.variant || 'Variant'} | Qty: {r.qty || ''} | Amount: {r.amount || ''}
                </option>
              ))}
            </select>
          </div>

          <div />
        </div>

        <button className="btn blue-bg" id="applyInvoiceFilterBtn" type="button" onClick={handleApply}>
          Apply Invoice Filter
        </button>
        <button className="btn dark-bg" id="clearInvoiceFilterBtn" type="button" onClick={clearInvoice}>
          Clear Filter
        </button>
        {msg ? <div className="notice" style={{ marginTop: 12 }}>{msg}</div> : null}
      </div>

      <div className="panel">
        <h2>📋 All Invoice Records</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice Type</th>
                <th>Date</th>
                <th>Party</th>
                <th>Article</th>
                <th>Variant</th>
                <th>Qty</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 50).map((r) => (
                <tr key={r.id}>
                  <td>{invoiceLabel(r)}</td>
                  <td>{r.date}</td>
                  <td>{r.vendor}</td>
                  <td>{r.article}</td>
                  <td>{r.variant}</td>
                  <td>{r.qty}</td>
                  <td>{r.amount}</td>
                  <td>{r.status}</td>
                  <td>
                    <button className="smallbtn" type="button" onClick={() => fillFromRecord(r.id)}>
                      Load
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel invoice">
        <h2>Invoice Print</h2>
        <div className="grid">
          <div>
            <label>Company Name</label>
            <input id="companyName" value={invoice.companyName} onChange={(e) => setInvoice({ ...invoice, companyName: e.target.value })} />
          </div>
          <div>
            <label>Company Phone</label>
            <input id="companyPhone" value={invoice.companyPhone} onChange={(e) => setInvoice({ ...invoice, companyPhone: e.target.value })} />
          </div>
          <div>
            <label>Company Address</label>
            <input id="companyAddress" value={invoice.companyAddress} onChange={(e) => setInvoice({ ...invoice, companyAddress: e.target.value })} />
          </div>
          <div>
            <label>Customer</label>
            <input id="invCustomer" value={invoice.customer} onChange={(e) => setInvoice({ ...invoice, customer: e.target.value })} />
          </div>
          <div>
            <label>Invoice No</label>
            <input id="invNo" value={invoice.invoiceNo} onChange={(e) => setInvoice({ ...invoice, invoiceNo: e.target.value })} />
          </div>
          <div>
            <label>Article</label>
            <input id="invArticle" value={invoice.article} onChange={(e) => setInvoice({ ...invoice, article: e.target.value })} />
          </div>
          <div>
            <label>Variant</label>
            <input id="invVariant" value={invoice.variant} onChange={(e) => setInvoice({ ...invoice, variant: e.target.value })} />
          </div>
          <div>
            <label>Qty</label>
            <input id="invQty" type="number" value={invoice.qty} onChange={(e) => setInvoice({ ...invoice, qty: e.target.value })} />
          </div>
          <div>
            <label>Amount</label>
            <input id="invAmount" type="number" value={invoice.amount} onChange={(e) => setInvoice({ ...invoice, amount: e.target.value })} />
          </div>
        </div>

        <button className="btn dark-bg" id="printInvoiceBtn" type="button" onClick={() => window.print()}>
          Print Invoice / PDF
        </button>

        <hr />

        <h2 id="printCompanyName">{invoice.companyName}</h2>
        <p id="printCompanyInfo">{[invoice.companyPhone, invoice.companyAddress].filter(Boolean).join(' | ')}</p>
        <h2 id="printInvoiceType">{invoiceLabel(selected)}</h2>
        <h2 id="printInvNo">{invoice.invoiceNo}</h2>
        <p id="printInvCustomer">{invoice.customer}</p>

        <table>
          <thead>
            <tr>
              <th>Article</th>
              <th>Variant</th>
              <th>Qty</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td id="printInvArticle">{invoice.article}</td>
              <td id="printInvVariant">{invoice.variant}</td>
              <td id="printInvQty">{invoice.qty}</td>
              <td id="printInvAmount">{invoice.amount}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

