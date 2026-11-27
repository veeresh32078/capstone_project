import { useDataset } from '@/context/DatasetContext';
import PageHeader from '@/components/PageHeader';
import DatasetProfilePanel from '@/components/DatasetProfilePanel';
import { Sliders, Info } from 'lucide-react';
import { getFieldLabel } from '@/services/datasetProfileService';
import type { NormalizedField } from '@/types/alert';

export default function Settings() {
  const { meta, mapping, profile, rawHeaders } = useDataset();

  return (
    <div>
      <PageHeader title="Settings" description="Application configuration and dataset metadata." />

      <div className="space-y-4">
        {meta && profile && (
          <DatasetProfilePanel />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-medium text-slate-200">Column Mapping</h3>
            </div>
            {mapping ? (
              <dl className="space-y-2 text-sm">
                {(Object.keys(mapping) as NormalizedField[]).map((field) => {
                  const col = mapping[field];
                  return (
                    <div key={field} className="flex items-center justify-between border-b border-slate-800/60 pb-2 last:border-0">
                      <span className="text-slate-400 text-xs">{getFieldLabel(field)}</span>
                      <span className={`text-xs font-mono ${col ? 'text-cyan-300' : 'text-slate-600 italic'}`}>
                        {col ?? 'Not available in this dataset'}
                      </span>
                    </div>
                  );
                })}
              </dl>
            ) : (
              <p className="text-sm text-slate-500">No column mapping available. Upload a dataset to see mapping.</p>
            )}
          </div>

          <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-medium text-slate-200">About</h3>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Security Analytics Platform — Alert Integration & Deduplication is a university capstone prototype.
              All processing happens client-side in the browser. The architecture is structured so that the services
              layer (parser, validation, normalization, deduplication, analytics, export) can be replaced with a
              FastAPI backend and database persistence without changing the UI.
            </p>
            {meta && (
              <div className="mt-4 text-xs text-slate-500">
                Current dataset: {meta.fileName} — {meta.rows.toLocaleString()} records, {rawHeaders.length} columns
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
