import { useDataset } from '@/context/DatasetContext';
import type { PageKey } from './Sidebar';
import type { ReactNode } from 'react';
import { UploadCloud } from 'lucide-react';

interface EmptyStateProps {
  onNavigate: (page: PageKey) => void;
  title?: string;
  description?: string;
  children?: ReactNode;
}

export default function EmptyState({ onNavigate, title = 'No dataset uploaded', description = 'Upload a CSV file to begin analysis.', children }: EmptyStateProps) {
  const { isProcessed } = useDataset();
  if (isProcessed) return <>{children}</>;
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700 mb-4">
        <UploadCloud className="w-8 h-8 text-slate-500" />
      </div>
      <h3 className="text-lg font-medium text-slate-300">{title}</h3>
      <p className="text-sm text-slate-500 mt-1 max-w-md">{description}</p>
      <button
        onClick={() => onNavigate('upload')}
        className="mt-6 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-medium hover:bg-cyan-400 transition-colors"
      >
        <UploadCloud className="w-4 h-4" />
        Upload Dataset
      </button>
    </div>
  );
}
