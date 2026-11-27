import { useRef, useState } from 'react';
import { UploadCloud, FileText, X, Loader2, BarChart3, FileDown } from 'lucide-react';
import { parseCsv, type ParseResult } from '@/services/csvParser';
import { useDataset } from '@/context/DatasetContext';
import { downloadSampleTemplate } from '@/services/exportService';
import type { PageKey } from './Sidebar';

interface UploadZoneProps {
  onAnalyzed: () => void;
  onNavigate: (page: PageKey) => void;
}

type Phase = 'idle' | 'parsing' | 'ready' | 'error';

export default function UploadZone({ onAnalyzed, onNavigate }: UploadZoneProps) {
  const { processDataset, meta, isProcessed, resetDataset } = useDataset();
  const inputRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (f: File) => {
    setError('');
    if (!f.name.toLowerCase().endsWith('.csv')) {
      setPhase('error');
      setError('Wrong file type. Please upload a .csv file.');
      setFile(null);
      setParseResult(null);
      return;
    }
    setFile(f);
    setPhase('parsing');
    const result = await parseCsv(f);
    if (result.rows.length === 0 && result.errors.length > 0) {
      setPhase('error');
      setError('Failed to parse CSV: ' + result.errors.join(', '));
      setParseResult(null);
      return;
    }
    if (result.rows.length === 0) {
      setPhase('error');
      setError('The CSV file is empty or contains no valid rows.');
      setParseResult(null);
      return;
    }
    setParseResult(result);
    setPhase('ready');
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const analyze = () => {
    if (!file || !parseResult) return;
    resetDataset();
    processDataset(parseResult, file.name, file.size);
    onAnalyzed();
  };

  const removeFile = () => {
    setFile(null);
    setParseResult(null);
    setPhase('idle');
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const formatSize = (b: number) => {
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">Upload Security Alert Dataset</h2>
          <p className="text-sm text-slate-400 mt-1">Drag and drop your CSV file here or browse from your computer</p>
        </div>
        <button
          onClick={downloadSampleTemplate}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 border border-slate-700 hover:bg-slate-800/60 transition-colors"
        >
          <FileDown className="w-4 h-4" />
          Download Sample CSV Template
        </button>
      </div>

      {isProcessed && meta && (
        <div className="rounded-lg bg-cyan-500/5 border border-cyan-500/20 px-4 py-3 flex items-center justify-between">
          <div className="text-sm text-cyan-200">
            A dataset is currently loaded: <span className="font-medium">{meta.fileName}</span> ({meta.rows.toLocaleString()} alerts)
          </div>
          <button
            onClick={() => { resetDataset(); removeFile(); }}
            className="text-xs text-cyan-300 hover:text-cyan-200 underline"
          >
            Upload New Dataset
          </button>
        </div>
      )}

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-all ${
          dragging
            ? 'border-cyan-500 bg-cyan-500/5'
            : 'border-slate-700 bg-slate-900/40 hover:border-slate-600'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />
        <UploadCloud className="w-10 h-10 text-cyan-400/60 mx-auto mb-3" />
        <p className="text-slate-300 text-sm">
          <span className="text-cyan-300 font-medium">Click to browse</span> or drag and drop your CSV file here
        </p>
        <p className="text-xs text-slate-500 mt-1">Supported format: CSV</p>
      </div>

      {phase === 'parsing' && (
        <div className="rounded-lg bg-slate-900/60 border border-slate-800 p-4 flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
          <span className="text-sm text-slate-300">Parsing CSV file...</span>
        </div>
      )}

      {phase === 'error' && (
        <div className="rounded-lg bg-red-500/5 border border-red-500/20 p-4 flex items-start gap-3">
          <X className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm text-red-300 font-medium">Upload Error</div>
            <div className="text-sm text-slate-400 mt-0.5">{error}</div>
          </div>
        </div>
      )}

      {phase === 'ready' && file && parseResult && (
        <div className="rounded-lg bg-slate-900/60 border border-slate-800 p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                <FileText className="w-5 h-5 text-cyan-300" />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-200">{file.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {formatSize(file.size)} • {parseResult.rows.length.toLocaleString()} rows
                </div>
              </div>
            </div>
            <button
              onClick={removeFile}
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-300 hover:bg-slate-800/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-300 text-xs border border-emerald-500/20">
              Ready for analysis
            </span>
            {parseResult.errors.length > 0 && (
              <span className="px-2 py-1 rounded-md bg-amber-500/10 text-amber-300 text-xs border border-amber-500/20">
                {parseResult.errors.length} parse warnings
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={analyze}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-medium hover:bg-cyan-400 transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              Analyze Dataset
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2.5 rounded-lg text-sm text-slate-300 border border-slate-700 hover:bg-slate-800/60 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
