import React from 'react';
import { usePosStore } from '../store/usePosStore';
import { RecordsTable } from '../components/tables/RecordsTable';


export function InventoryPage() {
  const records = usePosStore((s) => s.records);
  const refreshFromLocalStorage = usePosStore((s) => s.refreshFromLocalStorage);
  const [search, setSearch] = React.useState('');

  const inventoryRecords = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((r) => r.source === 'Manual Inventory' || r.source === 'Bulk Stock')
      .filter((r) => (!q ? true : JSON.stringify(r).toLowerCase().includes(q)));
  }, [records, search]);

  const invRows = React.useMemo(() => {
    const map = new Map<
      string,
      { article: string; variant: string; category: string; vendor: string; purchaseQty: number; saleQty: number; stockQty: number; purchaseAmount: number; saleAmount: number }
    >();

    records
      .filter((r) => r.source === 'Manual Inventory' || r.source === 'Bulk Stock' || r.type === 'Sale')
      .forEach((r) => {
      const article = String(r.article || '').trim() || 'No Article';
      const variant = String(r.variant || '').trim();
      const key = `${article}__${variant}`;
      if (!map.has(key)) {
        map.set(key, {
          article,
          variant,
          category: r.category || '',
          vendor: r.vendor || '',
          purchaseQty: 0,
          saleQty: 0,
          stockQty: 0,
          purchaseAmount: 0,
          saleAmount: 0,
        });
      }
      const x = map.get(key)!;
      if (r.source === 'Manual Inventory' || r.source === 'Bulk Stock') {
        x.purchaseQty += Number(r.qty) || 0;
        x.purchaseAmount += Number(r.amount) || 0;
      }
      if (r.type === 'Sale') {
        x.saleQty += Number(r.qty) || 0;
        x.saleAmount += Number(r.amount) || 0;
      }
      x.stockQty = x.purchaseQty - x.saleQty;
    });

    const q = search.trim().toLowerCase();
    const list = Array.from(map.values()).filter((x) => !q || JSON.stringify(x).toLowerCase().includes(q));
    return {
      purchaseQtyTotal: list.reduce((s, x) => s + x.purchaseQty, 0),
      saleQtyTotal: list.reduce((s, x) => s + x.saleQty, 0),
      stockQtyTotal: list.reduce((s, x) => s + x.stockQty, 0),
      list,
    };
  }, [records, search]);

  // Inventory blueprint uses a custom table; until we rewrite it, show stock rows via a RecordsTable-like layout.
  return (
    <div className="page">
      <div className="banner">📦 INVENTORY / STOCK REPORT</div>

      <div className="cards">
        <div className="card">
          <div className="label">Stock In</div>
          <div id="invPurchaseQtyTotal" className="value green">{Math.round(invRows.purchaseQtyTotal).toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="label">Sale Qty</div>
          <div id="invSaleQtyTotal" className="value orange">{Math.round(invRows.saleQtyTotal).toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="label">Stock Qty</div>
          <div id="invStockQtyTotal" className="value blue">{Math.round(invRows.stockQtyTotal).toLocaleString()}</div>
        </div>
      </div>

      <div className="panel">
        <h2>Stock by Article</h2>
        <div className="toolbar">
          <input id="inventorySearch" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search inventory..." />
          <button className="btn blue-bg" type="button" onClick={() => { setSearch(''); refreshFromLocalStorage(); }}>
            Refresh
          </button>
          <button className="btn dark-bg" type="button" onClick={() => window.print()}>
            Print/PDF
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Article</th>
                <th>Variant</th>
                <th>Category</th>
                <th>Vendor</th>
                <th>Stock In</th>
                <th>Sale Qty</th>
                <th>Stock Qty</th>
                <th>Stock In Amount</th>
                <th>Sale Amount</th>
              </tr>
            </thead>
            <tbody>
              {invRows.list.map((x) => (
                <tr key={`${x.article}-${x.variant}`}>
                  <td>{x.article}</td>
                  <td>{x.variant}</td>
                  <td>{x.category}</td>
                  <td>{x.vendor}</td>
                  <td>{x.purchaseQty}</td>
                  <td>{x.saleQty}</td>
                  <td>{x.stockQty}</td>
                  <td>{x.purchaseAmount}</td>
                  <td>{x.saleAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h2>Inventory Data</h2>
        <div className="table-wrap">
          <RecordsTable rows={inventoryRecords} />
        </div>
      </div>
    </div>
  );
}

