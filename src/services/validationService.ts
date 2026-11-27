import type { ColumnMapping, NormalizedField, RawRow, ValidationCheck, ValidationSummary } from '@/types/alert';

const RECOMMENDED_FIELDS: NormalizedField[] = ['timestamp', 'source_ip', 'event_type', 'severity'];

export function validateDataset(
  rows: RawRow[],
  headers: string[],
  mapping: ColumnMapping
): ValidationSummary {
  const checks: ValidationCheck[] = [];

  if (rows.length > 0) {
    checks.push({ label: 'File successfully uploaded', status: 'success', detail: 'CSV file loaded' });
    checks.push({ label: 'CSV successfully parsed', status: 'success', detail: `${headers.length} columns detected` });
    checks.push({ label: 'Number of records detected', status: 'success', detail: `${rows.length.toLocaleString()} rows` });
  } else {
    checks.push({ label: 'CSV successfully parsed', status: 'error', detail: 'No rows found' });
    return { records: 0, valid: 0, warnings: 0, errors: 1, checks };
  }

  const mappedCount = Object.values(mapping).filter((v) => v !== null && v !== undefined).length;
  checks.push({
    label: 'Column mapping',
    status: mappedCount > 0 ? 'success' : 'warning',
    detail: mappedCount > 0 ? `${mappedCount} fields mapped to normalized schema` : 'No standard fields recognized — raw data will be shown as-is',
  });

  const missingRecommended = RECOMMENDED_FIELDS.filter((f) => !mapping[f]);
  if (missingRecommended.length > 0) {
    checks.push({
      label: 'Recommended columns',
      status: 'warning',
      detail: `Optional column not found: ${missingRecommended.join(', ')}`,
    });
  }

  let missingValues = 0;
  let emptyRows = 0;
  rows.forEach((r) => {
    const vals = Object.values(r).filter((v) => v !== undefined);
    if (vals.length === 0) {
      emptyRows++;
      return;
    }
    vals.forEach((v) => {
      if (v === undefined || String(v).trim() === '') missingValues++;
    });
  });
  if (missingValues > 0) {
    checks.push({ label: 'Missing values', status: 'warning', detail: `${missingValues.toLocaleString()} empty cells found` });
  }
  if (emptyRows > 0) {
    checks.push({ label: 'Empty rows', status: 'warning', detail: `${emptyRows} empty rows skipped` });
  }

  if (mapping.timestamp) {
    let invalidTs = 0;
    rows.forEach((r) => {
      const v = r[mapping.timestamp!];
      if (v && String(v).trim() !== '' && isNaN(Date.parse(String(v)))) invalidTs++;
    });
    if (invalidTs > 0) {
      checks.push({ label: 'Invalid timestamps', status: 'warning', detail: `${invalidTs} rows with unparseable timestamps` });
    }
  }

  if (mapping.id) {
    const ids = new Map<string, number>();
    rows.forEach((r) => {
      const v = r[mapping.id!];
      if (v !== undefined && String(v).trim() !== '') {
        ids.set(String(v).trim(), (ids.get(String(v).trim()) ?? 0) + 1);
      }
    });
    let dupIds = 0;
    ids.forEach((c) => { if (c > 1) dupIds += c - 1; });
    if (dupIds > 0) {
      checks.push({ label: 'Duplicate IDs', status: 'warning', detail: `${dupIds} duplicate ID values detected` });
    }
  }

  const errors = checks.filter((c) => c.status === 'error').length;
  const warnings = checks.filter((c) => c.status === 'warning').length;
  const valid = errors === 0 ? rows.length : 0;

  return { records: rows.length, valid, warnings, errors, checks };
}
