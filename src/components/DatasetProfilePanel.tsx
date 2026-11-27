import { useDataset } from '@/context/DatasetContext';
import { getFieldLabel } from '@/services/datasetProfileService';
import { Database, Map, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import type { NormalizedField } from '@/types/alert';

export default function DatasetProfilePanel() {
  const { profile, meta, mapping } = useDataset();
  if (!profile || !meta) return null;

  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
        <Database className="w-4 h-4 text-cyan-400" />
        <h3 className="text-sm font-semibold text-slate-200">Dataset Profile</h3>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-slate-800">
        <Stat label="Dataset Name" value={meta.fileName} mono />
        <Stat label="File Size" value={`${(meta.fileSize / 1024).toFixed(1)} KB`} />
        <Stat label="Total Rows" value={meta.rows.toLocaleString()} />
        <Stat label="Total Columns" value={meta.columns.toString()} />
      </div>
      <div className="p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Map className="w-4 h-4 text-slate-500" />
            <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Detected Dataset Columns</h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {profile.detectedColumns.map((col) => {
              const mapped = Object.values(mapping ?? {}).includes(col);
              return (
                <span key={col} className={`px-2 py-1 rounded text-xs font-mono border ${
                  mapped ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20' : 'bg-slate-800/60 text-slate-500 border-slate-700'
                }`}>
                  {col}
                </span>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Field Mapping</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {profile.mappedFields.map(({ field, sourceColumn }: { field: NormalizedField; sourceColumn: string | null }) => (
              <div key={field} className="flex items-center justify-between text-sm border-b border-slate-800/60 pb-1.5">
                <span className="text-slate-400 text-xs">{getFieldLabel(field)}</span>
                {sourceColumn ? (
                  <span className="flex items-center gap-1.5 text-xs font-mono text-cyan-300">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {sourceColumn}
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-slate-600 italic">
                    <XCircle className="w-3 h-3 text-slate-700" />
                    Not available in this dataset
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">Missing values:</span>
            <span className="text-slate-200 font-medium">{profile.missingValues.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">Duplicate IDs:</span>
            <span className="text-slate-200 font-medium">{profile.duplicateIds.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-400">Dataset type:</span>
            <span className="text-cyan-300 font-medium">{profile.datasetType}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-slate-900/60 px-4 py-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-sm text-slate-200 mt-0.5 truncate ${mono ? 'font-mono' : 'font-medium'}`} title={value}>{value}</div>
    </div>
  );
}
