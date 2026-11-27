import { FileWarning, MapPin, Clock, AlertOctagon } from 'lucide-react';
import type { Incident } from '@/types/alert';
import { SeverityBadge } from './SeverityBadge';

export default function IncidentCard({ incident }: { incident: Incident }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20">
            <FileWarning className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <div className="text-xs font-mono text-slate-500">{incident.id}</div>
            <div className="text-sm font-medium text-slate-200">{incident.title}</div>
          </div>
        </div>
        {incident.severity && <SeverityBadge severity={incident.severity} />}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          <AlertOctagon className="w-3.5 h-3.5 text-slate-500" />
          <span>{incident.alert_count} related alerts</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <MapPin className="w-3.5 h-3.5 text-slate-500" />
          <span className="font-mono">{incident.source_ip}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span>First: {incident.first_seen ? new Date(incident.first_seen).toLocaleString() : '—'}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span>Last: {incident.last_seen ? new Date(incident.last_seen).toLocaleString() : '—'}</span>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className={`px-2 py-0.5 rounded text-xs border ${
          incident.status === 'Open'
            ? 'bg-red-500/10 text-red-300 border-red-500/20'
            : incident.status === 'Investigating'
            ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
        }`}>
          {incident.status}
        </span>
        <span className="text-xs text-slate-500">Event: {incident.event_type}</span>
      </div>
    </div>
  );
}
