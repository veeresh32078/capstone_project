import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useDataset } from '@/context/DatasetContext';
import { getFieldLabel } from '@/services/datasetProfileService';

export default function AnalysisDetails() {
  const { analytics, meta, profile, duplicateGroups, records, mapping } = useDataset();
  const [open, setOpen] = useState(false);

  if (!analytics || !meta) return null;

  const mappedCount = Object.values(mapping ?? {}).filter((v) => v !== null && v !== undefined).length;

  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-800 overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-2 px-5 py-4 hover:bg-slate-800/40 transition-colors">
        {open ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
        <h3 className="text-sm font-semibold text-slate-200">Analysis Details</h3>
        <span className="text-xs text-slate-500 ml-2">— transparency panel for evaluators</span>
      </button>
      {open && (
        <div className="px-5 pb-5 space-y-3 border-t border-slate-800 pt-4">
          <DetailRow label="Dataset rows analyzed" value={analytics.totalRecords.toLocaleString()} />
          <DetailRow label="Columns detected" value={meta.columns.toString()} />
          <DetailRow label="Mapped fields" value={`${mappedCount} of 15 normalized fields`} />
          <DetailRow label="Records used for duplicate detection" value={analytics.totalRecords.toLocaleString()} />
          <DetailRow label="Duplicate groups found" value={duplicateGroups.length.toLocaleString()} />
          <DetailRow label="Unique records" value={analytics.uniqueRecords.toLocaleString()} />
          <DetailRow label="Duplicate records" value={analytics.duplicateRecords.toLocaleString()} />
          <DetailRow label="Duplicate rate" value={`${analytics.duplicateRate.toFixed(2)}%`} />
          <DetailRow label="Missing values" value={analytics.missingValues.toLocaleString()} />
          <DetailRow label="Dataset type" value={profile?.datasetType ?? 'Unknown'} />
          <div className="pt-2">
            <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Fingerprint fields used for deduplication</div>
            {duplicateGroups[0]?.fingerprint_fields.length ? (
              <div className="flex flex-wrap gap-1.5">
                {duplicateGroups[0].fingerprint_fields.map((f) => (
                  <span key={f} className="px-2 py-0.5 rounded text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    {getFieldLabel(f)}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-600">No fingerprint fields available — all records classified as unique.</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 last:border-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm text-slate-200 font-mono">{value}</span>
    </div>
  );
}
