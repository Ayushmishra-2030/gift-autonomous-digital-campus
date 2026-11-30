import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { Badge } from '../common/Badge';
import { ConfirmModal } from '../common/ConfirmModal';

export const AdminLogsAndDataView: React.FC = () => {
  const { state, exportCampusJson, importCampusJson, resetAllDemoData } = useCampus();
  const [resetOpen, setResetOpen] = useState(false);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJson = () => {
    const json = exportCampusJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gift-campus-demo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setImportMsg({ ok: false, text: 'File exceeds 2 MB safety limit.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importCampusJson(text);
      setImportMsg({ ok: res.ok, text: res.message });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Activity Logs, Export/Import &amp; Data Reset
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Backup, restore, or reset local demonstration data. JSON imports are
          strictly schema-validated.
        </p>
      </div>

      {/* Data Controls */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 dark:bg-blue-600"
        >
          <Download className="h-4 w-4" />
          Export Campus JSON
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Upload className="h-4 w-4" />
          Import Campus JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportFile}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <RotateCcw className="h-4 w-4" />
          Reset All Demo Data
        </button>
      </div>

      {importMsg && (
        <div
          className={`rounded-xl border p-3.5 text-sm font-medium ${
            importMsg.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {importMsg.text}
        </div>
      )}

      {/* Activity Logs */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Local Activity Audit Log ({state.activityLogs.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {state.activityLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="slate">{log.actorRole}</Badge>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {log.action}
                  </span>
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  {log.actorName}: {log.details}
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {log.timestamp.replace('T', ' ').slice(0, 19)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={resetOpen}
        title="Reset All Demonstration Data?"
        message="This will erase all locally added students, faculty, attendance edits, and events, and restore the initial demonstration dataset."
        confirmLabel="Yes, Reset Demo Data"
        destructive
        onConfirm={() => {
          resetAllDemoData();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
