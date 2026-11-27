import type { ColumnMapping, DatasetProfile, NormalizedField, RawRow } from '@/types/alert';

const ALL_FIELDS: NormalizedField[] = [
  'id', 'timestamp', 'source', 'event_type', 'source_ip', 'destination_ip',
  'severity', 'status', 'protocol', 'source_port', 'destination_port',
  'service', 'username', 'description', 'label',
];

const FIELD_LABELS: Record<NormalizedField, string> = {
  id: 'Record ID',
  timestamp: 'Timestamp',
  source: 'Source',
  event_type: 'Event Type / Attack Category',
  source_ip: 'Source IP',
  destination_ip: 'Destination IP',
  severity: 'Severity',
  status: 'Status',
  protocol: 'Protocol',
  source_port: 'Source Port',
  destination_port: 'Destination Port',
  service: 'Service',
  username: 'Username',
  description: 'Description',
  label: 'Label',
};

export function getFieldLabel(field: string): string {
  return FIELD_LABELS[field as NormalizedField] ?? field;
}

export function buildDatasetProfile(
  rows: RawRow[],
  headers: string[],
  mapping: ColumnMapping
): DatasetProfile {
  const mappedFields = ALL_FIELDS.map((field) => ({
    field,
    sourceColumn: mapping[field] ?? null,
  }));

  const mappedColumnNames = new Set(
    Object.values(mapping).filter((v): v is string => v !== null && v !== undefined)
  );
  const unmappedColumns = headers.filter((h) => !mappedColumnNames.has(h));

  let missingValues = 0;
  rows.forEach((r) => {
    Object.values(r).forEach((v) => {
      if (v === undefined || String(v).trim() === '') missingValues++;
    });
  });

  let duplicateIds = 0;
  if (mapping.id) {
    const ids = new Map<string, number>();
    rows.forEach((r) => {
      const v = r[mapping.id!];
      if (v !== undefined && String(v).trim() !== '') {
        ids.set(String(v).trim(), (ids.get(String(v).trim()) ?? 0) + 1);
      }
    });
    ids.forEach((c) => { if (c > 1) duplicateIds += c - 1; });
  }

  const datasetType = detectDatasetType(headers, mapping);

  const availableFields = ALL_FIELDS.filter((f) => mapping[f]).map((f) => FIELD_LABELS[f]);
  const missingFields = ALL_FIELDS.filter((f) => !mapping[f]).map((f) => FIELD_LABELS[f]);

  return {
    detectedColumns: headers,
    mappedFields,
    unmappedColumns,
    missingValues,
    duplicateIds,
    datasetType,
    availableFields,
    missingFields,
  };
}

function detectDatasetType(headers: string[], mapping: ColumnMapping): string {
  const lower = headers.map((h) => h.toLowerCase().trim());
  const has = (s: string) => lower.some((h) => h.includes(s));

  // UNSW-NB15 signatures
  if (has('srcip') && has('dstip') && (has('attack_cat') || has('attack') || has('proto'))) {
    return 'UNSW-NB15 style';
  }
  // CIC-IDS2017 signatures
  if ((has('flow duration') || has('flow_duration') || has('destination port') || has('destination_port')) && (has('label') || has('source ip') || has('source_ip'))) {
    return 'CIC-IDS2017 style';
  }
  // Generic alert dataset
  if (mapping.severity && mapping.source) {
    return 'Security Alert log';
  }
  // Network flow
  if (mapping.source_ip && mapping.destination_ip && mapping.protocol) {
    return 'Network flow log';
  }
  return 'Generic CSV';
}
