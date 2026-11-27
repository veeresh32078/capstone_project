import { Download, Filter, Copy, FileBarChart } from 'lucide-react';
import { useDataset } from '@/context/DatasetContext';
import { downloadAllAlerts, downloadUniqueAlerts, downloadDuplicateAlerts, downloadSummaryReport } from '@/services/exportService';

export default function DownloadButtons() {
  const { records, meta, analytics } = useDataset();
  const base = meta?.fileName.replace(/\.csv$/i, '') ?? 'security_alerts';
  const disabled = records.length === 0;

  const btn = "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

  const summary = analytics
    ? { total: analytics.totalRecords, unique: analytics.uniqueRecords, duplicate: analytics.duplicateRecords, rate: analytics.duplicateRate }
    : { total: 0, unique: 0, duplicate: 0, rate: 0 };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <button onClick={() => downloadAllAlerts(records, base)} disabled={disabled} className={`${btn} bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/20`}>
        <Download className="w-4 h-4" />
        Download All Records
      </button>
      <button onClick={() => downloadUniqueAlerts(records, base)} disabled={disabled} className={`${btn} bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20`}>
        <Filter className="w-4 h-4" />
        Download Unique Records
      </button>
      <button onClick={() => downloadDuplicateAlerts(records, base)} disabled={disabled} className={`${btn} bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20`}>
        <Copy className="w-4 h-4" />
        Download Duplicate Records
      </button>
      <button onClick={() => downloadSummaryReport(records, meta?.fileName ?? '', summary)} disabled={disabled} className={`${btn} bg-slate-700/40 text-slate-200 border border-slate-600 hover:bg-slate-700/60`}>
        <FileBarChart className="w-4 h-4" />
        Download Summary
      </button>
    </div>
  );
}
