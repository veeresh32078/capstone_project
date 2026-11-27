import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type {
  AnalyticsSummary,
  ColumnMapping,
  DatasetMeta,
  DatasetProfile,
  DuplicateGroup,
  Incident,
  ProcessedRecord,
  RawRow,
  ValidationSummary,
} from '@/types/alert';
import { detectColumns, type ParseResult } from '@/services/csvParser';
import { validateDataset } from '@/services/validationService';
import { normalizeDataset } from '@/services/normalizationService';
import { detectDuplicates, buildDuplicateGroups, getFingerprintFields } from '@/services/deduplicationService';
import { buildIncidents, computeAnalytics } from '@/services/analyticsService';
import { buildDatasetProfile } from '@/services/datasetProfileService';

interface DatasetContextValue {
  rawHeaders: string[];
  rawPreview: RawRow[];
  mapping: ColumnMapping | null;
  profile: DatasetProfile | null;
  validation: ValidationSummary | null;
  records: ProcessedRecord[];
  duplicateGroups: DuplicateGroup[];
  incidents: Incident[];
  analytics: AnalyticsSummary | null;
  meta: DatasetMeta | null;
  isProcessed: boolean;
  processDataset: (parseResult: ParseResult, fileName: string, fileSize: number) => void;
  resetDataset: () => void;
}

const DatasetContext = createContext<DatasetContextValue | null>(null);

export function DatasetProvider({ children }: { children: ReactNode }) {
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawPreview, setRawPreview] = useState<RawRow[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [profile, setProfile] = useState<DatasetProfile | null>(null);
  const [validation, setValidation] = useState<ValidationSummary | null>(null);
  const [records, setRecords] = useState<ProcessedRecord[]>([]);
  const [meta, setMeta] = useState<DatasetMeta | null>(null);

  const isProcessed = records.length > 0;

  const processDataset = useCallback((parseResult: ParseResult, fileName: string, fileSize: number) => {
    // Complete reset of previous state before processing new data
    setRawHeaders([]);
    setRawPreview([]);
    setMapping(null);
    setProfile(null);
    setValidation(null);
    setRecords([]);
    setMeta(null);

    const detected = detectColumns(parseResult.headers);
    const valid = validateDataset(parseResult.rows, parseResult.headers, detected);
    const normalized = normalizeDataset(parseResult.rows, detected);
    const fpFields = getFingerprintFields(detected);
    const deduped = detectDuplicates(normalized, fpFields);
    const dsProfile = buildDatasetProfile(parseResult.rows, parseResult.headers, detected);

    setRawHeaders(parseResult.headers);
    setRawPreview(parseResult.rows.slice(0, 20));
    setMapping(detected);
    setProfile(dsProfile);
    setValidation(valid);
    setRecords(deduped);
    setMeta({
      fileName,
      fileSize,
      rows: deduped.length,
      columns: parseResult.headers.length,
      uploadedAt: new Date().toISOString(),
    });
  }, []);

  const resetDataset = useCallback(() => {
    setRawHeaders([]);
    setRawPreview([]);
    setMapping(null);
    setProfile(null);
    setValidation(null);
    setRecords([]);
    setMeta(null);
  }, []);

  const duplicateGroups = useMemo(() => buildDuplicateGroups(records), [records]);
  const incidents = useMemo(() => buildIncidents(records), [records]);
  const analytics = useMemo(
    () => (isProcessed && mapping ? computeAnalytics(records, incidents, mapping) : null),
    [records, incidents, isProcessed, mapping]
  );

  const value: DatasetContextValue = {
    rawHeaders,
    rawPreview,
    mapping,
    profile,
    validation,
    records,
    duplicateGroups,
    incidents,
    analytics,
    meta,
    isProcessed,
    processDataset,
    resetDataset,
  };

  return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>;
}

export function useDataset() {
  const ctx = useContext(DatasetContext);
  if (!ctx) throw new Error('useDataset must be used within DatasetProvider');
  return ctx;
}
