import { useState } from 'react';
import { useDataset } from '@/context/DatasetContext';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import DuplicateGroups from '@/components/DuplicateGroups';
import StatCard from '@/components/StatCard';
import { Bell, Activity, Copy, Percent } from 'lucide-react';
import { BeforeAfterChart } from '@/components/Charts';
import type { PageKey } from '@/components/Sidebar';

export default function Deduplication({ onNavigate }: { onNavigate: (p: PageKey) => void }) {
  const { analytics, duplicateGroups } = useDataset();
  const [view, setView] = useState<'all' | 'unique' | 'duplicates'>('all');

  return (
    <div>
      <PageHeader
        title="Alert Deduplication"
        description="Rule-based fingerprint deduplication using only fields available in the uploaded dataset."
      />
      <EmptyState onNavigate={onNavigate}>
        {analytics && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatCard label="Total Records" value={analytics.totalRecords.toLocaleString()} icon={Bell} accent="cyan" />
              <StatCard label="Unique Records" value={analytics.uniqueRecords.toLocaleString()} icon={Activity} accent="emerald" />
              <StatCard label="Duplicate Records" value={analytics.duplicateRecords.toLocaleString()} icon={Copy} accent="amber" />
              <StatCard label="Duplicate Rate" value={`${analytics.duplicateRate.toFixed(2)}%`} icon={Percent} accent="red" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5">
                <h3 className="text-sm font-medium text-slate-300 mb-4">Before vs After Deduplication</h3>
                <BeforeAfterChart before={analytics.totalRecords} after={analytics.uniqueRecords} />
              </div>
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 space-y-4">
                <h3 className="text-sm font-medium text-slate-300">Deduplication Summary</h3>
                <SummaryRow label="Before Deduplication" value={`${analytics.totalRecords.toLocaleString()} records`} color="text-amber-300" />
                <SummaryRow label="After Deduplication" value={`${analytics.uniqueRecords.toLocaleString()} records`} color="text-emerald-300" />
                <SummaryRow label="Records Reduced" value={`${analytics.duplicateRecords.toLocaleString()} records`} color="text-cyan-300" />
                <SummaryRow label="Reduction Rate" value={`${analytics.duplicateRate.toFixed(2)}%`} color="text-slate-200" />
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              {(['all', 'unique', 'duplicates'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    view === v
                      ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 border border-slate-700 hover:bg-slate-800/60'
                  }`}
                >
                  {v === 'all' ? 'Keep All' : v === 'unique' ? 'Show Unique Only' : 'Show Duplicates Only'}
                </button>
              ))}
            </div>

            {view === 'unique' && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-500 text-sm">
                {analytics.uniqueRecords.toLocaleString()} unique records have no duplicate group. View them in the Alerts page.
              </div>
            )}
            {(view === 'all' || view === 'duplicates') && <DuplicateGroups groups={duplicateGroups} />}
          </>
        )}
      </EmptyState>
    </div>
  );
}

function SummaryRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-800 pb-3 last:border-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className={`text-sm font-semibold ${color}`}>{value}</span>
    </div>
  );
}
