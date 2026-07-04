import React from 'react';
import { usePosStore } from '../store/usePosStore';
import type { MasterType } from '../store/posTypes';

const masterTypes = ['Vendor', 'Article', 'Category', 'Expense Category', 'Method', 'Status'];
const variantOptions = ['X Small', 'Small', 'Medium', 'Large', 'X Large'];

export function MastersPage() {
  const masters = usePosStore((s) => s.masters);
  const addMaster = usePosStore((s) => s.addMaster);
  const removeMaster = usePosStore((s) => s.removeMaster);
  const updateMasterField = usePosStore((s) => s.updateMasterField);
  const [type, setType] = React.useState<MasterType>('Category');
  const [name, setName] = React.useState('');
  const [search, setSearch] = React.useState('');
  const [msg, setMsg] = React.useState('');
  const [editingId, setEditingId] = React.useState('');
  const [variant, setVariant] = React.useState('');
  const [draft, setDraft] = React.useState({ type: '', name: '', variant: '' });

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return masters.filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q));
  }, [masters, search]);

  const onAdd = () => {
    setMsg('');
    if (!name.trim()) {
      setMsg('Enter master name.');
      return;
    }
    if (type === 'Article' && !variant) {
      setMsg('Select article variant.');
      return;
    }
    addMaster({ type, name: name.trim(), details: type === 'Article' ? variant : '' });
    setName('');
    setVariant('');
    setMsg('Saved');
  };

  const startEdit = (m: { id: string; type: string; name: string; details: string }) => {
    setEditingId(m.id);
    setDraft({ type: m.type, name: m.name, variant: m.details || '' });
    setMsg('');
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (!draft.name.trim()) {
      setMsg('Master name is required.');
      return;
    }
    if (draft.type === 'Article' && !draft.variant) {
      setMsg('Select article variant.');
      return;
    }
    updateMasterField(editingId, 'type', draft.type);
    updateMasterField(editingId, 'name', draft.name.trim());
    updateMasterField(editingId, 'details', draft.type === 'Article' ? draft.variant : '');
    setEditingId('');
    setDraft({ type: '', name: '', variant: '' });
    setMsg('Master updated.');
  };

  const cancelEdit = () => {
    setEditingId('');
    setDraft({ type: '', name: '', variant: '' });
  };

  return (
    <div className="page active">
      <div className="banner">MANUAL ADD MASTER FILE</div>
      <div className="panel">
        <h2>Manual Add Master Data {msg ? <span className="saved">{msg}</span> : null}</h2>
        <div className="grid">
          <div>
            <label>Master Type</label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setName('');
                setVariant('');
              }}
            >
              {masterTypes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          {type === 'Article' ? (
            <div>
              <label>Variant</label>
              <select value={variant} onChange={(e) => setVariant(e.target.value)}>
                <option value="">Select Variant</option>
                {variantOptions.map((v) => <option key={v}>{v}</option>)}
              </select>
            </div>
          ) : null}
        </div>
        <button className="btn green-bg" type="button" onClick={onAdd}>Add Master Manually</button>
        <button className="btn dark-bg" type="button" onClick={() => { setName(''); setVariant(''); }}>Clear</button>
      </div>

      <div className="panel">
        <h2>Master List</h2>
        <div className="toolbar">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search master..." />
          <button className="btn blue-bg" type="button" onClick={() => setSearch('')}>Refresh Master List</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Type</th><th>Name</th><th>Variant</th><th>Action</th></tr></thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id}>
                  {editingId === m.id ? (
                    <>
                      <td>
                        <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value, variant: '' })}>
                          {masterTypes.map((t) => <option key={t}>{t}</option>)}
                        </select>
                      </td>
                      <td><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></td>
                      <td>
                        {draft.type === 'Article' ? (
                          <select value={draft.variant} onChange={(e) => setDraft({ ...draft, variant: e.target.value })}>
                            <option value="">Select Variant</option>
                            {variantOptions.map((v) => <option key={v}>{v}</option>)}
                          </select>
                        ) : null}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="smallbtn" type="button" onClick={saveEdit}>Save</button>
                          <button className="smallbtn muted" type="button" onClick={cancelEdit}>Cancel</button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{m.type}</td>
                      <td>{m.name}</td>
                      <td>{m.type === 'Article' ? m.details : ''}</td>
                      <td>
                        <div className="row-actions">
                          <button className="smallbtn" type="button" onClick={() => startEdit(m)}>Edit</button>
                          <button className="smallbtn delete" type="button" onClick={() => confirm('Remove master?') && removeMaster(m.id)}>Remove</button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

