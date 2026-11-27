import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsUpDown, Filter, X } from 'lucide-react';
import type { ColumnMapping, ProcessedRecord, RawRow } from '@/types/alert';
import { SeverityBadge } from './SeverityBadge';

interface AlertTableProps {
  records: ProcessedRecord[];
  rawHeaders: string[];
  rawPreview: RawRow[];
  mapping: ColumnMapping | null;
  externalSearch?: string;
  onRowClick?: (r: ProcessedRecord) => void;
}

type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 15;

export default function AlertTable({ records, rawHeaders, rawPreview, mapping, externalSearch = '', onRowClick }: AlertTableProps) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [dupFilter, setDupFilter] = useState<'All' | 'Unique' | 'Duplicate'>('All');
  const [sortKey, setSortKey] = useState<string>('id');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(0);

  const severities = useMemo(() => Array.from(new Set(records.map((r) => r.severity).filter(Boolean))).sort(), [records]);
  const sources = useMemo(() => Array.from(new Set(records.map((r) => r.source).filter(Boolean))).sort(), [records]);

  const effectiveSearch = (externalSearch || search).toLowerCase();

  const filtered = useMemo(() => {
    return records
      .filter((r) => {
        if (severityFilter !== 'All' && r.severity !== severityFilter) return false;
        if (sourceFilter !== 'All' && r.source !== sourceFilter) return false;
        if (dupFilter !== 'All' && r.duplicate_status !== dupFilter) return false;
        if (effectiveSearch) {
          const hay = `${r.id} ${r.source_ip} ${r.event_type} ${r.source} ${r.severity} ${r.destination_ip} ${r.username} ${r.description} ${r.label}`.toLowerCase();
          if (!hay.includes(effectiveSearch)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const av = String((a as Record<string, unknown>)[sortKey] ?? '');
        const bv = String((b as Record<string, unknown>)[sortKey] ?? '');
        if (sortDir === 'asc') return av.localeCompare(bv);
        return bv.localeCompare(av);
      });
  }, [records, severityFilter, sourceFilter, dupFilter, effectiveSearch, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const pageRows = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const toggleSort = (k: string) => {
    if (sortKey === k) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setSortDir('asc'); }
  };

  const resetFilters = () => {
    setSeverityFilter('All');
    setSourceFilter('All');
    setDupFilter('All');
    setSearch('');
    setPage(0);
  };

  const hasFilters = severityFilter !== 'All' || sourceFilter !== 'All' || dupFilter !== 'All' || search;
  const selectClass = "px-2.5 py-1.5 rounded-md bg-slate-800/60 border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50";

  // Build display columns from mapping — only show fields that exist in the dataset
  const displayColumns = useMemo(() => {
    const cols: { key: string; label: string }[] = [{ key: 'id', label: mapping?.id ?? 'ID' }];
    if (mapping?.timestamp) cols.push({ key: 'timestamp', label: mapping.timestamp });
    if (mapping?.source) cols.push({ key: 'source', label: mapping.source });
    if (mapping?.event_type) cols.push({ key: 'event_type', label: mapping.event_type });
    if (mapping?.source_ip) cols.push({ key: 'source_ip', label: mapping.source_ip });
    if (mapping?.destination_ip) cols.push({ key: 'destination_ip', label: mapping.destination_ip });
    if (mapping?.severity) cols.push({ key: 'severity', label: mapping.severity });
    if (mapping?.protocol) cols.push({ key: 'protocol', label: mapping.protocol });
    if (mapping?.label) cols.push({ key: 'label', label: mapping.label });
    cols.push({ key: 'duplicate_group', label: 'Dup Group' });
    return cols;
  }, [mapping]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Filter className="w-4 h-4" />
          <span>Filters:</span>
        </div>
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          placeholder="Search..."
          className="px-3 py-1.5 rounded-md bg-slate-800/60 border border-slate-700 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50 w-44"
        />
        {severities.length > 0 && (
          <select value={severityFilter} onChange={(e) => { setSeverityFilter(e.target.value); setPage(0); }} className={selectClass}>
            <option value="All">All Severities</option>
            {severities.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
        {sources.length > 0 && (
          <select value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(0); }} className={selectClass}>
            <option value="All">All Sources</option>
            {sources.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
        <select value={dupFilter} onChange={(e) => { setDupFilter(e.target.value as 'All' | 'Unique' | 'Duplicate'); setPage(0); }} className={selectClass}>
          <option value="All">All Records</option>
          <option value="Unique">Unique Only</option>
          <option value="Duplicate">Duplicates Only</option>
        </select>
        {hasFilters && (
          <button onClick={resetFilters} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200">
            <X className="w-3 h-3" /> Clear
          </button>
        )}
        <div className="ml-auto text-xs text-slate-500">
          {filtered.length.toLocaleString()} of {records.length.toLocaleString()} records
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-900/80 text-slate-400 text-xs uppercase tracking-wider">
                {displayColumns.map((col) => (
                  <th key={col.key} className="px-3 py-2.5 text-left font-medium">
                    <button onClick={() => toggleSort(col.key)} className="flex items-center gap-1 hover:text-slate-200">
                      {col.label}
                      <ChevronsUpDown className={`w-3 h-3 ${sortKey === col.key ? 'text-cyan-400' : 'text-slate-600'}`} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={displayColumns.length} className="px-3 py-8 text-center text-slate-500">No records match the current filters.</td>
                </tr>
              ) : pageRows.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => onRowClick?.(r)}
                  className="border-t border-slate-800 hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  {displayColumns.map((col) => {
                    const val = String((r as Record<string, unknown>)[col.key] ?? '');
                    if (col.key === 'severity') {
                      return <td key={col.key} className="px-3 py-2.5"><SeverityBadge severity={val} /></td>;
                    }
                    if (col.key === 'duplicate_group') {
                      return (
                        <td key={col.key} className="px-3 py-2.5 text-xs">
                          {val && val !== 'null' ? <span className="text-amber-300 font-mono">{val}</span> : <span className="text-slate-600">—</span>}
                        </td>
                      );
                    }
                    if (col.key === 'timestamp') {
                      return <td key={col.key} className="px-3 py-2.5 text-slate-400 text-xs">{val ? new Date(val).toLocaleString() : '—'}</td>;
                    }
                    if (col.key === 'source_ip' || col.key === 'destination_ip') {
                      return <td key={col.key} className="px-3 py-2.5 text-slate-400 font-mono text-xs">{val || '—'}</td>;
                    }
                    return <td key={col.key} className="px-3 py-2.5 text-slate-300 text-xs">{val || '—'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-xs text-slate-500">Page {currentPage + 1} of {totalPages}</div>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(Math.max(0, currentPage - 1))} disabled={currentPage === 0} className="p-1.5 rounded-md border border-slate-700 text-slate-400 hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => setPage(Math.min(totalPages - 1, currentPage + 1))} disabled={currentPage >= totalPages - 1} className="p-1.5 rounded-md border border-slate-700 text-slate-400 hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Raw data preview section */}
      {rawPreview.length > 0 && (
        <details className="mt-6 rounded-xl border border-slate-800 bg-slate-900/40 overflow-hidden">
          <summary className="px-4 py-3 cursor-pointer text-sm text-slate-300 hover:bg-slate-800/40">
            Raw Data Preview (first {rawPreview.length} rows — {rawHeaders.length} columns)
          </summary>
          <div className="overflow-x-auto border-t border-slate-800">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-900/80 text-slate-400">
                  {rawHeaders.map((h) => <th key={h} className="px-2 py-2 text-left font-medium whitespace-nowrap">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rawPreview.map((row, i) => (
                  <tr key={i} className="border-t border-slate-800/60">
                    {rawHeaders.map((h) => <td key={h} className="px-2 py-1.5 text-slate-400 whitespace-nowrap">{row[h] ?? ''}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}
