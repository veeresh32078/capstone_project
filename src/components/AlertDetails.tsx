import { X } from 'lucide-react';
import type { ProcessedRecord } from '@/types/alert';
import { SeverityBadge } from './SeverityBadge';

interface AlertDetailsProps {
  record: ProcessedRecord;
  onClose: () => void;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase tracking-wider">{label}</div>
      <div className="text-sm text-slate-200 mt-0.5 break-words">{value || '—'}</div>
    </div>
  );
}

export default function AlertDetails({ record, onClose }: AlertDetailsProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-xl bg-slate-900 border border-slate-700 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            {record.severity && <SeverityBadge severity={record.severity} />}
            <h3 className="text-sm font-semibold text-slate-100">Record Details — {record.id}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md text-slate-500 hover:text-slate-200 hover:bg-slate-800/60">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 grid grid-cols-2 gap-4">
          <Field label="Record ID" value={record.id} />
          <Field label="Timestamp" value={record.timestamp ? new Date(record.timestamp).toLocaleString() : ''} />
          <Field label="Source" value={record.source} />
          <Field label="Event Type / Category" value={record.event_type} />
          <Field label="Source IP" value={record.source_ip} />
          <Field label="Destination IP" value={record.destination_ip} />
          <Field label="Severity" value={record.severity} />
          <Field label="Protocol" value={record.protocol} />
          <Field label="Source Port" value={record.source_port} />
          <Field label="Destination Port" value={record.destination_port} />
          <Field label="Service" value={record.service} />
          <Field label="Username" value={record.username} />
          <Field label="Status" value={record.status} />
          <Field label="Label" value={record.label} />
          <Field label="Duplicate Group" value={record.duplicate_group ?? '—'} />
          <Field label="Occurrence Count" value={String(record.duplicate_count)} />
          <div className="col-span-2">
            <Field label="Description" value={record.description} />
          </div>
        </div>
      </div>
    </div>
  );
}
