import { Search, Bell, User } from 'lucide-react';
import { useDataset } from '@/context/DatasetContext';
import type { PageKey } from './Sidebar';

interface HeaderProps {
  onNavigate: (page: PageKey) => void;
  search: string;
  onSearchChange: (v: string) => void;
}

export default function Header({ onNavigate, search, onSearchChange }: HeaderProps) {
  const { meta } = useDataset();

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30 flex items-center px-6 gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-slate-200">Security Analytics Platform</span>
        <span className="text-xs text-slate-500 hidden md:inline">Alert Integration & Deduplication</span>
      </div>
      <div className="flex-1 flex items-center gap-3 max-w-md mx-auto">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search alerts, IPs, events..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>
      <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
        <span className="text-slate-500">File:</span>
        {meta ? (
          <button
            onClick={() => onNavigate('upload')}
            className="text-cyan-300 hover:text-cyan-200 truncate max-w-[200px]"
            title={meta.fileName}
          >
            {meta.fileName}
          </button>
        ) : (
          <span className="text-slate-500 italic">No dataset uploaded</span>
        )}
      </div>
      <button className="relative p-2 rounded-lg hover:bg-slate-800/60 transition-colors">
        <Bell className="w-4 h-4 text-slate-400" />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400" />
      </button>
      <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
        <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
          <User className="w-4 h-4 text-cyan-300" />
        </div>
        <div className="hidden md:block leading-tight">
          <div className="text-xs font-medium text-slate-200">Analyst</div>
          <div className="text-[10px] text-slate-500">analyst@sec.org</div>
        </div>
      </div>
    </header>
  );
}
