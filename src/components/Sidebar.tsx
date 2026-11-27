import { Shield, LayoutDashboard, Upload, Bell, Copy, BarChart3, FileWarning, FileText, Settings, LogOut } from 'lucide-react';

export type PageKey =
  | 'dashboard'
  | 'upload'
  | 'alerts'
  | 'deduplication'
  | 'analytics'
  | 'incidents'
  | 'reports'
  | 'settings';

interface SidebarProps {
  active: PageKey;
  onNavigate: (page: PageKey) => void;
  onLogout: () => void;
}

const NAV: { key: PageKey; label: string; icon: typeof Shield }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'upload', label: 'Upload Dataset', icon: Upload },
  { key: 'alerts', label: 'Alerts', icon: Bell },
  { key: 'deduplication', label: 'Deduplication', icon: Copy },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'incidents', label: 'Incidents', icon: FileWarning },
  { key: 'reports', label: 'Reports', icon: FileText },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ active, onNavigate, onLogout }: SidebarProps) {
  return (
    <aside className="w-60 shrink-0 border-r border-slate-800 bg-slate-900/80 backdrop-blur flex flex-col h-screen sticky top-0">
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-slate-800">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
          <Shield className="w-5 h-5 text-cyan-400" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-slate-100">SEC AP</div>
          <div className="text-[10px] text-cyan-400/70 tracking-wider">SECURITY ANALYTICS</div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ key, label, icon: Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
      <div className="px-3 py-4 border-t border-slate-800">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
