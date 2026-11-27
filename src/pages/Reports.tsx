import { useDataset } from '@/context/DatasetContext';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import DownloadButtons from '@/components/DownloadButtons';
import StatCard from '@/components/StatCard';
import { Bell, Activity, Copy, Percent } from 'lucide-react';
import type { PageKey } from '@/components/Sidebar';

export default function Reports({ onNavigate }: { onNavigate: (p: PageKey) => void }) {
  const { analytics, meta } = useDataset();

  return (
    <div>
      <PageHeader title="Reports" description="Download processed results as CSV files for offline analysis." />
      <EmptyState onNavigate={onNavigate}>
        {analytics && meta && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatCard label="Total Records" value={analytics.totalRecords.toLocaleString()} icon={Bell} accent="cyan" />
              <StatCard label="Unique Records" value={analytics.uniqueRecords.toLocaleString()} icon={Activity} accent="emerald" />
              <StatCard label="Duplicate Records" value={analytics.duplicateRecords.toLocaleString()} icon={Copy} accent="amber" />
              <StatCard label="Duplicate Rate" value={`${analytics.duplicateRate.toFixed(2)}%`} icon={Percent} accent="red" />
            </div>
            <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 mb-6">
              <h3 className="text-sm font-medium text-slate-300 mb-1">Export Options</h3>
              <p className="text-xs text-slate-500 mb-4">
                Exported CSV includes original fields plus: duplicate_status, duplicate_group, duplicate_count.
              </p>
              <DownloadButtons />
            </div>
          </>
        )}
      </EmptyState>
    </div>
  );
}
