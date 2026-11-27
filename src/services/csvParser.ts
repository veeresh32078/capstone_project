import Papa from 'papaparse';
import type { ColumnMapping, NormalizedField, RawRow } from '@/types/alert';

export interface ParseResult {
  headers: string[];
  rows: RawRow[];
  errors: string[];
  meta: { delimiter: string; rowCount: number };
}

export function parseCsv(file: File): Promise<ParseResult> {
  return new Promise((resolve) => {
    Papa.parse<RawRow>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: (results) => {
        const headers = (results.meta.fields ?? []) as string[];
        const rows = (results.data as RawRow[]).filter(
          (r) => r && Object.values(r).some((v) => v !== undefined && String(v).trim() !== '')
        );
        const errors = (results.errors ?? []).map((e) => e.message);
        resolve({
          headers,
          rows,
          errors,
          meta: { delimiter: results.meta.delimiter ?? ',', rowCount: rows.length },
        });
      },
      error: (err) => {
        resolve({ headers: [], rows: [], errors: [err.message], meta: { delimiter: ',', rowCount: 0 } });
      },
    });
  });
}

const FIELD_ALIASES: Record<NormalizedField, string[]> = {
  id: ['id', 'alert_id', 'alertid', 'alert id', 'uid', 'uuid', 'record_id', 'row_id'],
  timestamp: ['timestamp', 'time', 'date', 'datetime', 'event_time', 'eventtime', 'created_at', 'detected_at', 'stime', 'start_time', 'ltime', 'end_time', 'flow_start', 'flow_end'],
  source: ['source', 'sensor', 'device', 'system', 'tool', 'vendor', 'host', 'source_device', 'probe'],
  event_type: ['event_type', 'eventtype', 'event', 'event name', 'name', 'alert_type', 'alerttype', 'rule', 'signature', 'message', 'attack_cat', 'attack category', 'attack', 'category', 'type', 'classification', 'attack_type'],
  source_ip: ['source_ip', 'sourceip', 'src_ip', 'srcip', 'source ip', 'source address', 'src', 'attacker_ip', 'from_ip', 'sourceipaddress', 'originating_ip'],
  destination_ip: ['destination_ip', 'destinationip', 'dest_ip', 'dst_ip', 'destip', 'destination ip', 'destination address', 'dst', 'target_ip', 'to_ip', 'destinationipaddress'],
  severity: ['severity', 'sev', 'level', 'priority', 'risk', 'risk_score', 'threat_level', 'confidence'],
  status: ['status', 'state', 'alert_status', 'alert state', 'resolution', 'disposition', 'state_label'],
  protocol: ['protocol', 'proto', 'l4_protocol', 'transport', 'l4proto', 'protocol_name'],
  source_port: ['source_port', 'sport', 'src_port', 'srcport', 'source port', 'sport '],
  destination_port: ['destination_port', 'dsport', 'dst_port', 'dstport', 'dest_port', 'dport', 'destination port', 'service_port'],
  service: ['service', 'svc', 'application', 'app', 'service_name'],
  username: ['username', 'user', 'account', 'user_name', 'login', 'principal', 'user_id'],
  description: ['description', 'desc', 'details', 'detail', 'info', 'summary', 'notes', 'reason', 'message_text'],
  label: ['label', 'attack', 'is_attack', 'target', 'outcome', 'class', 'prediction'],
};

export function detectColumns(headers: string[]): ColumnMapping {
  const normalized = headers.map((h) => h.toLowerCase().trim().replace(/\s+/g, '_'));
  const used = new Set<number>();
  const mapping: ColumnMapping = {};

  (Object.keys(FIELD_ALIASES) as NormalizedField[]).forEach((field) => {
    const aliases = FIELD_ALIASES[field];
    // Exact match first
    for (let i = 0; i < normalized.length; i++) {
      if (used.has(i)) continue;
      if (aliases.includes(normalized[i])) {
        mapping[field] = headers[i];
        used.add(i);
        return;
      }
    }
    // Partial match
    for (let i = 0; i < normalized.length; i++) {
      if (used.has(i)) continue;
      if (aliases.some((a) => normalized[i].includes(a) || a.includes(normalized[i]))) {
        mapping[field] = headers[i];
        used.add(i);
        return;
      }
    }
    mapping[field] = null;
  });

  return mapping;
}

export function unparseCsv(rows: Record<string, unknown>[]): string {
  return Papa.unparse(rows);
}
