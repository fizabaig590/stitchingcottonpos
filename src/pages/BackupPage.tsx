import React from 'react';
import { usePosStore } from '../store/usePosStore';

export function BackupPage() {
  const exportBackup = usePosStore((s) => s.exportBackup);
  const importBackupJson = usePosStore((s) => s.importBackupJson);
  const clearAllData = usePosStore((s) => s.clearAllData);
  const autoDownloadSettings = usePosStore((s) => s.autoDownloadSettings);
  const setAutoDownloadSettings = usePosStore((s) => s.setAutoDownloadSettings);
  const refreshFromLocalStorage = usePosStore((s) => s.refreshFromLocalStorage);

  const download = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadLatestBackup = () => {
    const json = exportBackup();
    const d = new Date().toISOString();
    download(`SECURE_ERP_BACKUP_${d.slice(0, 10)}.json`, json, 'application/json');
    setImportMsg('Backup downloaded successfully.');
  };

  const [importMsg, setImportMsg] = React.useState('');

  return (
    <div className="page">
      <div className="panel">
        <h2>Auto File Update Center</h2>
        <div className="notice">
          Browser security ki wajah se original HTML file direct overwrite nahi hoti. Is React version mein latest state ka backup JSON download kiya ja sakta hai.
        </div>

        <div className="grid">
          <label>
            <input
              type="checkbox"
              checked={!!autoDownloadSettings.html}
              onChange={(e) => setAutoDownloadSettings({ html: e.target.checked })}
            />
            Auto Download Latest HTML After Save
          </label>
          <label>
            <input
              type="checkbox"
              checked={!!autoDownloadSettings.backup}
              onChange={(e) => setAutoDownloadSettings({ backup: e.target.checked })}
            />
            Auto Download Backup JSON After Save
          </label>
        </div>

        <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn green-bg" type="button" onClick={downloadLatestBackup}>
            Download Latest Backup JSON
          </button>
        </div>
      </div>

      <div className="banner">💾 AUTO UPDATE / BACKUP CENTER</div>
      <div className="panel">
        <h2>Backup / Restore</h2>
        <div className="notice">
          <b>Backup Security Warning:</b> Backup file mein sensitive business data hota hai.
        </div>

        <button className="btn green-bg" type="button" onClick={downloadLatestBackup}>
          💾 Download Backup JSON
        </button>

        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const txt = await f.text();
            const res = importBackupJson(txt);
            if (res.ok) refreshFromLocalStorage();
            setImportMsg(res.ok ? 'Backup restored successfully' : res.error);
            e.currentTarget.value = '';
          }}
        />

        <button
          className="btn red-bg"
          type="button"
          onClick={() => {
            if (confirm('Clear all records, masters, users and security settings?')) {
              clearAllData();
              setImportMsg('All local ERP data cleared.');
            }
          }}
        >
          Clear All Data
        </button>

        {importMsg ? <div className="notice" style={{ marginTop: 12 }}>{importMsg}</div> : null}
      </div>
    </div>
  );
}

