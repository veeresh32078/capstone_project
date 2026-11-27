import { useState } from 'react';
import { useDataset } from '@/context/DatasetContext';
import AlertTable from '@/components/AlertTable';
import AlertDetails from '@/components/AlertDetails';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import type { ProcessedRecord } from '@/types/alert';
import type { PageKey } from '@/components/Sidebar';

export default function Alerts({ onNavigate, search }: { onNavigate: (p: PageKey) => void; search: string }) {
  const { records, rawHeaders, rawPreview, mapping } = useDataset();
  const [selected, setSelected] = useState<ProcessedRecord | null>(null);

  return (
    <div>
      <PageHeader title="Alerts" description="Search, filter, sort, and inspect individual security records. Columns adapt to the uploaded dataset." />
      <EmptyState onNavigate={onNavigate}>
        <AlertTable
          records={records}
          rawHeaders={rawHeaders}
          rawPreview={rawPreview}
          mapping={mapping}
          externalSearch={search}
          onRowClick={setSelected}
        />
      </EmptyState>
      {selected && <AlertDetails record={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
