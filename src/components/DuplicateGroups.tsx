import { useState } from 'react';
import { ChevronDown, ChevronRight, Users } from 'lucide-react';
import type { DuplicateGroup } from '@/types/alert';
import { getFieldLabel } from '@/services/datasetProfileService';

export default function DuplicateGroups({ groups }: { groups: DuplicateGroup[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-500 text-sm">
        No duplicate groups detected in the current dataset with the available fields.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="text-xs text-slate-500 mb-3">
        Fingerprint fields used: {groups[0]?.fingerprint_fields.map(getFieldLabel).join(', ') || 'none'}
      </div>
      {groups.map((g, i) => {
        const isOpen = expanded === g.id;
        return (
          <div key={g.id} className="rounded-lg border border-slate-800 bg-slate-900/60 overflow-hidden">
            <button
              onClick={() => setExpanded(isOpen ? null : g.id)}
              className="w-full flex items-center gap-4 px-4 py-3 hover:bg-slate-800/40 transition-colors text-left"
            >
              {isOpen ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
              <div className="flex items-center gap-2 w-20">
                <Users className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-mono text-slate-400">#{String(i + 1).padStart(3, '0')}</span>
              </div>
              <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                {g.fingerprint_fields.slice(0, 4).map((f) => (
                  <div key={f}>
                    <div className="text-xs text-slate-500">{getFieldLabel(f)}</div>
                    <div className="text-slate-300 text-xs font-mono">{g.key_values[f] || '—'}</div>
                  </div>
                ))}
                <div>
                  <div className="text-xs text-slate-500">Occurrences</div>
                  <div className="text-amber-300 font-medium">{g.occurrences}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">First Seen</div>
                  <div className="text-slate-400 text-xs">{g.first_seen ? new Date(g.first_seen).toLocaleTimeString() : '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Last Seen</div>
                  <div className="text-slate-400 text-xs">{g.last_seen ? new Date(g.last_seen).toLocaleTimeString() : '—'}</div>
                </div>
              </div>
            </button>
            {isOpen && (
              <div className="border-t border-slate-800 bg-slate-950/40 p-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-slate-500 uppercase tracking-wider">
                      <th className="px-2 py-1.5 text-left">Record ID</th>
                      <th className="px-2 py-1.5 text-left">Timestamp</th>
                      {g.fingerprint_fields.map((f) => (
                        <th key={f} className="px-2 py-1.5 text-left">{getFieldLabel(f)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {g.records.map((r) => (
                      <tr key={r.id} className="border-t border-slate-800/60">
                        <td className="px-2 py-1.5 text-slate-300 font-mono">{r.id}</td>
                        <td className="px-2 py-1.5 text-slate-400">{r.timestamp ? new Date(r.timestamp).toLocaleString() : '—'}</td>
                        {g.fingerprint_fields.map((f) => (
                          <td key={f} className="px-2 py-1.5 text-slate-400">{String(r[f] ?? '—')}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
