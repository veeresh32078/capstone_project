export type DuplicateStatus = 'Unique' | 'Duplicate';

export interface RawRow {
  [key: string]: string | undefined;
}

export type NormalizedField =
  | 'id'
  | 'timestamp'
  | 'source'
  | 'event_type'
  | 'source_ip'
  | 'destination_ip'
  | 'severity'
  | 'status'
  | 'protocol'
  | 'source_port'
  | 'destination_port'
  | 'service'
  | 'username'
  | 'description'
  | 'label';

export type ColumnMapping = Partial<Record<NormalizedField, string | null>>;

export interface ProcessedRecord {
  [key: string]: unknown;
  id: string;
  timestamp: string;
  source: string;
  event_type: string;
  source_ip: string;
  destination_ip: string;
  severity: string;
  status: string;
  protocol: string;
  source_port: string;
  destination_port: string;
  service: string;
  username: string;
  description: string;
  label: string;
  duplicate_status: DuplicateStatus;
  duplicate_group: string | null;
  duplicate_count: number;
  fingerprint_fields: NormalizedField[];
  raw: RawRow;
}

export interface DuplicateGroup {
  id: string;
  fingerprint: string;
  fingerprint_fields: NormalizedField[];
  key_values: Record<string, string>;
  occurrences: number;
  first_seen: string;
  last_seen: string;
  records: ProcessedRecord[];
}

export interface Incident {
  id: string;
  title: string;
  source_ip: string;
  event_type: string;
  severity: string;
  alert_count: number;
  first_seen: string;
  last_seen: string;
  status: 'Open' | 'Investigating' | 'Resolved';
  alert_ids: string[];
}

export interface ValidationCheck {
  label: string;
  status: 'success' | 'warning' | 'error';
  detail: string;
}

export interface ValidationSummary {
  records: number;
  valid: number;
  warnings: number;
  errors: number;
  checks: ValidationCheck[];
}

export interface DatasetMeta {
  fileName: string;
  fileSize: number;
  rows: number;
  columns: number;
  uploadedAt: string;
}

export interface DatasetProfile {
  detectedColumns: string[];
  mappedFields: { field: NormalizedField; sourceColumn: string | null }[];
  unmappedColumns: string[];
  missingValues: number;
  duplicateIds: number;
  datasetType: string;
  availableFields: string[];
  missingFields: string[];
}

export interface CategoryBreakdown {
  name: string;
  count: number;
}

export interface AnalyticsSummary {
  totalRecords: number;
  uniqueRecords: number;
  duplicateRecords: number;
  duplicateRate: number;
  missingValues: number;
  numSources: number;
  numEventTypes: number;
  numSeverityLevels: number;
  numCategories: number;
  hasSeverity: boolean;
  hasSource: boolean;
  hasEventType: boolean;
  hasTimestamp: boolean;
  hasSourceIp: boolean;
  hasDestinationIp: boolean;
  hasProtocol: boolean;
  hasLabel: boolean;
  bySeverity: CategoryBreakdown[];
  bySource: CategoryBreakdown[];
  byEventType: CategoryBreakdown[];
  byStatus: CategoryBreakdown[];
  byProtocol: CategoryBreakdown[];
  byLabel: CategoryBreakdown[];
  topSourceIps: CategoryBreakdown[];
  topDestinationIps: CategoryBreakdown[];
  timeline: { timestamp: string; count: number }[];
  insights: string[];
  activeIncidents: number;
}

export interface RawDataPreview {
  headers: string[];
  rows: RawRow[];
}
