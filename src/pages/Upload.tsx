import { useState } from 'react';
import { useDataset } from '@/context/DatasetContext';
import UploadZone from '@/components/UploadZone';
import ValidationPanel from '@/components/ValidationPanel';
import DatasetProfilePanel from '@/components/DatasetProfilePanel';
import PageHeader from '@/components/PageHeader';
import type { PageKey } from '@/components/Sidebar';

interface UploadPageProps {
  onNavigate: (page: PageKey) => void;
}

export default function Upload({ onNavigate }: UploadPageProps) {
  const { validation, meta, isProcessed, profile } = useDataset();
  const [analyzed, setAnalyzed] = useState(false);

  return (
    <div>
      <PageHeader
        title="Upload Dataset"
        description="Upload your security alert CSV file for parsing, validation, and analysis."
      />
      <div className="space-y-6">
        <UploadZone
          onAnalyzed={() => { setAnalyzed(true); onNavigate('dashboard'); }}
          onNavigate={onNavigate}
        />
        {isProcessed && profile && meta && (
          <DatasetProfilePanel />
        )}
        {isProcessed && validation && meta && (
          <ValidationPanel summary={validation} />
        )}
        {analyzed && isProcessed && (
          <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-300">
            Dataset analyzed successfully. Navigate to the Dashboard to view insights.
          </div>
        )}
      </div>
    </div>
  );
}
