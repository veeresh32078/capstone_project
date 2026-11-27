import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: 'cyan' | 'emerald' | 'amber' | 'red' | 'blue' | 'violet';
  subtitle?: string;
}

const ACCENTS: Record<string, { bg: string; border: string; text: string }> = {
  cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-300' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-300' },
  amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-300' },
  red: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-300' },
  blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-300' },
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', text: 'text-violet-300' },
};

export default function StatCard({ label, value, icon: Icon, accent = 'cyan', subtitle }: StatCardProps) {
  const a = ACCENTS[accent];
  return (
    <div className="relative rounded-xl bg-slate-900/60 border border-slate-800 p-5 overflow-hidden group hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-slate-400 uppercase tracking-wider">{label}</div>
          <div className="mt-2 text-2xl font-bold text-slate-100">{value}</div>
          {subtitle && <div className="mt-1 text-xs text-slate-500">{subtitle}</div>}
        </div>
        <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${a.bg} border ${a.border}`}>
          <Icon className={`w-5 h-5 ${a.text}`} />
        </div>
      </div>
    </div>
  );
}
