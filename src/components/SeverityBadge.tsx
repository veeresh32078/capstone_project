const SEVERITY_PALETTE = [
  '#ef4444', '#f97316', '#eab308', '#3b82f6', '#06b6d4',
  '#8b5cf6', '#ec4899', '#10b981', '#64748b', '#a855f7',
];

export function getSeverityColor(name: string, index: number = 0): string {
  const lower = name.toLowerCase();
  if (lower.includes('critical') || lower.includes('severe') || lower.includes('fatal')) return '#ef4444';
  if (lower.includes('high') || lower.includes('major') || lower.includes('error')) return '#f97316';
  if (lower.includes('medium') || lower.includes('moderate') || lower.includes('warning')) return '#eab308';
  if (lower.includes('low') || lower.includes('minor')) return '#3b82f6';
  if (lower.includes('info') || lower.includes('normal') || lower.includes('benign')) return '#10b981';
  return SEVERITY_PALETTE[index % SEVERITY_PALETTE.length];
}

export function SeverityBadge({ severity }: { severity: string }) {
  if (!severity) {
    return <span className="text-xs text-slate-600">—</span>;
  }
  const color = getSeverityColor(severity);
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border"
      style={{ color, borderColor: `${color}40`, backgroundColor: `${color}15` }}
    >
      {severity}
    </span>
  );
}

export { SEVERITY_PALETTE };
