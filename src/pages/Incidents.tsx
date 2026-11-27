import { useDataset } from '@/context/DatasetContext';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import IncidentCard from '@/components/IncidentCard';
import type { PageKey } from '@/components/Sidebar';

export default function Incidents({ onNavigate }: { onNavigate: (p: PageKey) => void }) {
  const { incidents } = useDataset();

  return (
    <div>
      <PageHeader
        title="Incidents"
        description="Prototype correlation: alerts grouped by source IP, event type, and time proximity. This is separate from duplicate detection."
      />
      <EmptyState
        onNavigate={onNavigate}
        title="No incidents to display"
        description="Incidents are generated automatically once a dataset is uploaded and analyzed."
      >
        {incidents.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-500 text-sm">
            No correlated incidents detected. An incident requires at least 3 alerts from the same source IP and event type.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {incidents.map((inc) => (
              <IncidentCard key={inc.id} incident={inc} />
            ))}
          </div>
        )}
      </EmptyState>
    </div>
  );
}
