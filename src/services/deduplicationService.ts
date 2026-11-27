import type { ColumnMapping, DuplicateGroup, NormalizedField, ProcessedRecord } from '@/types/alert';

const FINGERPRINT_PRIORITY: NormalizedField[] = [
  'source_ip', 'destination_ip', 'protocol', 'source_port', 'destination_port',
  'service', 'event_type', 'source', 'severity', 'label',
];

export function getFingerprintFields(mapping: ColumnMapping): NormalizedField[] {
  return FINGERPRINT_PRIORITY.filter((f) => mapping[f]);
}

function buildFingerprint(record: ProcessedRecord, fields: NormalizedField[]): string {
  return fields.map((f) => String(record[f] ?? '').toLowerCase().trim()).join('|');
}

export function detectDuplicates(records: ProcessedRecord[], fields: NormalizedField[]): ProcessedRecord[] {
  if (fields.length === 0) {
    return records.map((r) => ({
      ...r,
      duplicate_status: 'Unique' as const,
      duplicate_group: null,
      duplicate_count: 1,
      fingerprint_fields: [],
    }));
  }

  const groups = new Map<string, ProcessedRecord[]>();
  records.forEach((r) => {
    const fp = buildFingerprint(r, fields);
    if (!groups.has(fp)) groups.set(fp, []);
    groups.get(fp)!.push(r);
  });

  let groupIndex = 0;
  const result: ProcessedRecord[] = [];
  groups.forEach((group) => {
    if (group.length > 1) {
      groupIndex++;
      const groupId = `GRP-${String(groupIndex).padStart(4, '0')}`;
      group.forEach((r) => {
        result.push({
          ...r,
          duplicate_status: 'Duplicate' as const,
          duplicate_group: groupId,
          duplicate_count: group.length,
          fingerprint_fields: fields,
        });
      });
    } else {
      result.push({
        ...group[0],
        duplicate_status: 'Unique' as const,
        duplicate_group: null,
        duplicate_count: 1,
        fingerprint_fields: fields,
      });
    }
  });

  return result;
}

export function buildDuplicateGroups(records: ProcessedRecord[]): DuplicateGroup[] {
  const groupMap = new Map<string, DuplicateGroup>();
  let idx = 0;

  records.forEach((r) => {
    if (r.duplicate_status !== 'Duplicate' || !r.duplicate_group) return;
    if (groupMap.has(r.duplicate_group)) {
      const g = groupMap.get(r.duplicate_group)!;
      g.records.push(r);
      g.occurrences = g.records.length;
      if (r.timestamp && r.timestamp < g.first_seen) g.first_seen = r.timestamp;
      if (r.timestamp && r.timestamp > g.last_seen) g.last_seen = r.timestamp;
    } else {
      idx++;
      const keyValues: Record<string, string> = {};
      r.fingerprint_fields.forEach((f) => { keyValues[f] = String(r[f] ?? ''); });
      groupMap.set(r.duplicate_group, {
        id: r.duplicate_group,
        fingerprint: buildFingerprint(r, r.fingerprint_fields),
        fingerprint_fields: r.fingerprint_fields,
        key_values: keyValues,
        occurrences: 1,
        first_seen: r.timestamp,
        last_seen: r.timestamp,
        records: [r],
      });
    }
  });

  return Array.from(groupMap.values()).sort((a, b) => b.occurrences - a.occurrences);
}
