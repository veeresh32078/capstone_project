import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { ValidationSummary } from '@/types/alert';

export default function ValidationPanel({ summary }: { summary: ValidationSummary }) {
  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800">
        <h3 className="text-sm font-semibold text-slate-200">Dataset Validation</h3>
      </div>
      <div className="grid grid-cols-4 gap-px bg-slate-800">
        {[
          { label: 'Records', value: summary.records, color: 'text-slate-100' },
          { label: 'Valid', value: summary.valid, color: 'text-emerald-300' },
          { label: 'Warnings', value: summary.warnings, color: 'text-amber-300' },
          { label: 'Errors', value: summary.errors, color: 'text-red-300' },
        ].map((s) => (
          <div key={s.label} className="bg-slate-900/60 px-4 py-3 text-center">
            <div className={`text-xl font-bold ${s.color}`}>{s.value.toLocaleString()}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="p-4 space-y-2">
        {summary.checks.map((c, i) => (
          <div key={i} className="flex items-start gap-3 text-sm">
            {c.status === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
            {c.status === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
            {c.status === 'error' && <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />}
            <div className="flex-1">
              <span className="text-slate-300">{c.label}</span>
              <span className="text-slate-500 ml-2">— {c.detail}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
