import type { AnalyticsSummary, CategoryBreakdown, ColumnMapping, Incident, ProcessedRecord } from '@/types/alert';

function countBy(records: ProcessedRecord[], selector: (r: ProcessedRecord) => string): CategoryBreakdown[] {
  const map = new Map<string, number>();
  records.forEach((r) => {
    const k = selector(r);
    if (!k) return;
    map.set(k, (map.get(k) ?? 0) + 1);
  });
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function computeAnalytics(
  records: ProcessedRecord[],
  incidents: Incident[],
  mapping: ColumnMapping
): AnalyticsSummary {
  const totalRecords = records.length;
  const uniqueRecords = records.filter((r) => r.duplicate_status === 'Unique').length;
  const duplicateRecords = totalRecords - uniqueRecords;
  const duplicateRate = totalRecords > 0 ? (duplicateRecords / totalRecords) * 100 : 0;

  let missingValues = 0;
  records.forEach((r) => {
    Object.values(r.raw).forEach((v) => {
      if (v === undefined || String(v).trim() === '') missingValues++;
    });
  });

  const bySeverity = mapping.severity ? countBy(records, (r) => r.severity) : [];
  const bySource = mapping.source ? countBy(records, (r) => r.source) : [];
  const byEventType = mapping.event_type ? countBy(records, (r) => r.event_type) : [];
  const byStatus = mapping.status ? countBy(records, (r) => r.status) : [];
  const byProtocol = mapping.protocol ? countBy(records, (r) => r.protocol) : [];
  const byLabel = mapping.label ? countBy(records, (r) => r.label) : [];

  const topSourceIps = mapping.source_ip
    ? countBy(records.filter((r) => r.source_ip), (r) => r.source_ip).slice(0, 10)
    : [];
  const topDestinationIps = mapping.destination_ip
    ? countBy(records.filter((r) => r.destination_ip), (r) => r.destination_ip).slice(0, 10)
    : [];

  const timelineMap = new Map<string, number>();
  if (mapping.timestamp) {
    records.forEach((r) => {
      if (!r.timestamp) return;
      const d = new Date(r.timestamp);
      if (isNaN(d.getTime())) return;
      const key = d.toISOString().slice(0, 16).replace('T', ' ');
      timelineMap.set(key, (timelineMap.get(key) ?? 0) + 1);
    });
  }
  const timeline = Array.from(timelineMap.entries())
    .map(([timestamp, count]) => ({ timestamp, count }))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const insights = generateInsights(records, mapping, {
    totalRecords, duplicateRecords, duplicateRate, missingValues,
    bySeverity, bySource, byEventType, byProtocol, byLabel, topSourceIps,
  });

  return {
    totalRecords,
    uniqueRecords,
    duplicateRecords,
    duplicateRate,
    missingValues,
    numSources: bySource.length,
    numEventTypes: byEventType.length,
    numSeverityLevels: bySeverity.length,
    numCategories: byEventType.length,
    hasSeverity: !!mapping.severity,
    hasSource: !!mapping.source,
    hasEventType: !!mapping.event_type,
    hasTimestamp: !!mapping.timestamp,
    hasSourceIp: !!mapping.source_ip,
    hasDestinationIp: !!mapping.destination_ip,
    hasProtocol: !!mapping.protocol,
    hasLabel: !!mapping.label,
    bySeverity,
    bySource,
    byEventType,
    byStatus,
    byProtocol,
    byLabel,
    topSourceIps,
    topDestinationIps,
    timeline,
    insights,
    activeIncidents: incidents.filter((i) => i.status !== 'Resolved').length,
  };
}

function generateInsights(
  records: ProcessedRecord[],
  mapping: ColumnMapping,
  data: {
    totalRecords: number; duplicateRecords: number; duplicateRate: number; missingValues: number;
    bySeverity: CategoryBreakdown[]; bySource: CategoryBreakdown[];
    byEventType: CategoryBreakdown[]; byProtocol: CategoryBreakdown[];
    byLabel: CategoryBreakdown[]; topSourceIps: CategoryBreakdown[];
  }
): string[] {
  const insights: string[] = [];
  insights.push(`Dataset contains ${data.totalRecords.toLocaleString()} records.`);

  if (data.duplicateRecords > 0) {
    insights.push(`${data.duplicateRecords.toLocaleString()} duplicate records detected (${data.duplicateRate.toFixed(2)}% duplicate rate).`);
  } else {
    insights.push('No duplicate records detected with the current fingerprint strategy.');
  }

  if (data.byEventType.length > 0) {
    insights.push(`Most common event/category: ${data.byEventType[0].name} (${data.byEventType[0].count.toLocaleString()} records).`);
  }
  if (data.bySource.length > 0) {
    insights.push(`Most frequent source: ${data.bySource[0].name} (${data.bySource[0].count.toLocaleString()} records).`);
  }
  if (data.topSourceIps.length > 0) {
    insights.push(`Most frequent source IP: ${data.topSourceIps[0].name} (${data.topSourceIps[0].count.toLocaleString()} records).`);
  }
  if (data.byProtocol.length > 0) {
    insights.push(`Most common protocol: ${data.byProtocol[0].name} (${data.byProtocol[0].count.toLocaleString()} records).`);
  }
  if (data.bySeverity.length > 0) {
    insights.push(`Severity levels found: ${data.bySeverity.map((s) => s.name).join(', ')}.`);
  }
  if (data.byLabel.length > 0) {
    const attackLabels = data.byLabel.filter((l) => l.name !== '0' && l.name.toLowerCase() !== 'normal' && l.name.toLowerCase() !== 'benign');
    if (attackLabels.length > 0) {
      const totalAttacks = attackLabels.reduce((sum, l) => sum + l.count, 0);
      const pct = (totalAttacks / data.totalRecords) * 100;
      insights.push(`${pct.toFixed(1)}% of records are labeled as attacks/anomalies.`);
    }
  }
  if (data.missingValues > 0) {
    insights.push(`${data.missingValues.toLocaleString()} missing values detected across the dataset.`);
  }
  return insights;
}

export function buildIncidents(records: ProcessedRecord[]): Incident[] {
  const groups = new Map<string, ProcessedRecord[]>();
  records.forEach((r) => {
    if (!r.source_ip || !r.event_type) return;
    const key = `${r.source_ip}|${r.event_type}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  });

  const incidents: Incident[] = [];
  let idx = 0;
  groups.forEach((group) => {
    if (group.length < 3) return;
    idx++;
    const times = group.map((r) => r.timestamp).filter(Boolean).sort();
    incidents.push({
      id: `INC-${String(idx).padStart(3, '0')}`,
      title: `Possible ${group[0].event_type} activity from ${group[0].source_ip}`,
      source_ip: group[0].source_ip,
      event_type: group[0].event_type,
      severity: group[0].severity || 'Unknown',
      alert_count: group.length,
      first_seen: times[0] ?? '',
      last_seen: times[times.length - 1] ?? '',
      status: 'Open',
      alert_ids: group.map((r) => r.id),
    });
  });

  return incidents.sort((a, b) => b.alert_count - a.alert_count);
}
