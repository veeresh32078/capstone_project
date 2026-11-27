import type { ProcessedRecord } from '@/types/alert';
import { unparseCsv } from './csvParser';

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function recordsToRows(records: ProcessedRecord[]): Record<string, unknown>[] {
  return records.map((r) => ({
    id: r.id,
    timestamp: r.timestamp,
    source: r.source,
    event_type: r.event_type,
    source_ip: r.source_ip,
    destination_ip: r.destination_ip,
    severity: r.severity,
    status: r.status,
    protocol: r.protocol,
    source_port: r.source_port,
    destination_port: r.destination_port,
    service: r.service,
    username: r.username,
    description: r.description,
    label: r.label,
    duplicate_status: r.duplicate_status,
    duplicate_group: r.duplicate_group ?? '',
    duplicate_count: r.duplicate_count,
  }));
}

export function downloadAllAlerts(records: ProcessedRecord[], baseName = 'security_alerts') {
  downloadBlob(unparseCsv(recordsToRows(records)), `${baseName}_all.csv`, 'text/csv');
}

export function downloadUniqueAlerts(records: ProcessedRecord[], baseName = 'security_alerts') {
  const unique = records.filter((r) => r.duplicate_status === 'Unique');
  downloadBlob(unparseCsv(recordsToRows(unique)), `${baseName}_unique.csv`, 'text/csv');
}

export function downloadDuplicateAlerts(records: ProcessedRecord[], baseName = 'security_alerts') {
  const dup = records.filter((r) => r.duplicate_status === 'Duplicate');
  downloadBlob(unparseCsv(recordsToRows(dup)), `${baseName}_duplicates.csv`, 'text/csv');
}

export function downloadSummaryReport(
  records: ProcessedRecord[],
  fileName: string,
  summary: { total: number; unique: number; duplicate: number; rate: number }
) {
  const lines = [
    'Security Analytics Platform - Summary Report',
    `Generated: ${new Date().toISOString()}`,
    `Source File: ${fileName}`,
    '',
    '--- Dataset Summary ---',
    `Total Records,${summary.total}`,
    `Unique Records,${summary.unique}`,
    `Duplicate Records,${summary.duplicate}`,
    `Duplicate Rate (%),${summary.rate.toFixed(2)}`,
    '',
    '--- Severity Breakdown ---',
  ];
  const sevMap: Record<string, number> = {};
  records.forEach((r) => { if (r.severity) sevMap[r.severity] = (sevMap[r.severity] ?? 0) + 1; });
  Object.entries(sevMap).forEach(([k, v]) => lines.push(`${k},${v}`));

  lines.push('', '--- Event Type / Category Breakdown ---');
  const evtMap: Record<string, number> = {};
  records.forEach((r) => { if (r.event_type) evtMap[r.event_type] = (evtMap[r.event_type] ?? 0) + 1; });
  Object.entries(evtMap).forEach(([k, v]) => lines.push(`${k},${v}`));

  lines.push('', '--- Source Breakdown ---');
  const srcMap: Record<string, number> = {};
  records.forEach((r) => { if (r.source) srcMap[r.source] = (srcMap[r.source] ?? 0) + 1; });
  Object.entries(srcMap).forEach(([k, v]) => lines.push(`${k},${v}`));

  downloadBlob(lines.join('\n'), 'summary_report.csv', 'text/csv');
}

export function downloadSampleTemplate() {
  const sample = [
    {
      id: 'ALT-0001',
      timestamp: '2025-09-21T10:20:11Z',
      source: 'Firewall',
      event_type: 'Failed Login',
      source_ip: '192.168.1.10',
      destination_ip: '10.0.0.1',
      severity: 'High',
      status: 'Open',
      protocol: 'TCP',
      port: '22',
      username: 'admin',
      description: 'SSH brute force attempt detected',
    },
    {
      id: 'ALT-0002',
      timestamp: '2025-09-21T10:20:15Z',
      source: 'Firewall',
      event_type: 'Failed Login',
      source_ip: '192.168.1.10',
      destination_ip: '10.0.0.1',
      severity: 'High',
      status: 'Open',
      protocol: 'TCP',
      port: '22',
      username: 'admin',
      description: 'SSH brute force attempt detected',
    },
    {
      id: 'ALT-0003',
      timestamp: '2025-09-21T10:25:00Z',
      source: 'IDS',
      event_type: 'Port Scan',
      source_ip: '172.16.0.5',
      destination_ip: '10.0.0.2',
      severity: 'Medium',
      status: 'Open',
      protocol: 'TCP',
      port: '443',
      username: '',
      description: 'Sequential port scan detected',
    },
    {
      id: 'ALT-0004',
      timestamp: '2025-09-21T10:30:00Z',
      source: 'Antivirus',
      event_type: 'Malware Detected',
      source_ip: '10.0.0.3',
      destination_ip: '10.0.0.1',
      severity: 'Critical',
      status: 'Open',
      protocol: 'TCP',
      port: '445',
      username: 'user01',
      description: 'Trojan detected on endpoint',
    },
    {
      id: 'ALT-0005',
      timestamp: '2025-09-21T10:35:00Z',
      source: 'Firewall',
      event_type: 'Failed Login',
      source_ip: '192.168.1.10',
      destination_ip: '10.0.0.1',
      severity: 'High',
      status: 'Open',
      protocol: 'TCP',
      port: '22',
      username: 'admin',
      description: 'SSH brute force attempt detected',
    },
  ];
  downloadBlob(unparseCsv(sample), 'sample_security_alerts_template.csv', 'text/csv');
}
