import type { ColumnMapping, NormalizedField, ProcessedRecord, RawRow } from '@/types/alert';

function getVal(row: RawRow, col: string | null | undefined): string {
  if (!col) return '';
  const v = row[col];
  return v === undefined ? '' : String(v).trim();
}

function normalizeIp(value: string): string {
  return value.trim().toLowerCase();
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

function normalizeTimestamp(value: string): string {
  if (!value) return '';
  const parsed = Date.parse(value);
  if (!isNaN(parsed)) return new Date(parsed).toISOString();
  return value;
}

function generateId(index: number, existing: string): string {
  if (existing) return existing;
  return `REC-${String(index + 1).padStart(6, '0')}`;
}

const FIELDS: NormalizedField[] = [
  'id', 'timestamp', 'source', 'event_type', 'source_ip', 'destination_ip',
  'severity', 'status', 'protocol', 'source_port', 'destination_port',
  'service', 'username', 'description', 'label',
];

export function normalizeDataset(rows: RawRow[], mapping: ColumnMapping): ProcessedRecord[] {
  return rows.map((row, index) => {
    const id = generateId(index, getVal(row, mapping.id));
    return {
      id,
      timestamp: normalizeTimestamp(getVal(row, mapping.timestamp)),
      source: getVal(row, mapping.source),
      event_type: getVal(row, mapping.event_type),
      source_ip: normalizeIp(getVal(row, mapping.source_ip)),
      destination_ip: normalizeIp(getVal(row, mapping.destination_ip)),
      severity: getVal(row, mapping.severity),
      status: getVal(row, mapping.status),
      protocol: getVal(row, mapping.protocol).toUpperCase(),
      source_port: getVal(row, mapping.source_port),
      destination_port: getVal(row, mapping.destination_port),
      service: getVal(row, mapping.service),
      username: normalizeText(getVal(row, mapping.username)),
      description: normalizeText(getVal(row, mapping.description)),
      label: getVal(row, mapping.label),
      duplicate_status: 'Unique' as const,
      duplicate_group: null,
      duplicate_count: 1,
      fingerprint_fields: [],
      raw: row,
    };
  });
}

export function getAvailableFields(mapping: ColumnMapping): NormalizedField[] {
  return FIELDS.filter((f) => mapping[f]);
}
