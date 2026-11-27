import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';
import type { AnalyticsSummary, CategoryBreakdown } from '@/types/alert';
import { getSeverityColor } from './SeverityBadge';

const CHART_COLORS = ['#06b6d4', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#64748b', '#a855f7'];

const tooltipStyle = {
  backgroundColor: '#0f172a',
  border: '1px solid #1e293b',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#e2e8f0',
};

function NoData({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-[260px] text-sm text-slate-500">
      {message}
    </div>
  );
}

export function CategoryBarChart({ data, title, horizontal = false, color = '#06b6d4' }: { data: CategoryBreakdown[]; title?: string; horizontal?: boolean; color?: string }) {
  if (!data || data.length === 0) return <NoData message="No data available for this chart." />;
  const rows = data.slice(0, 10);
  if (horizontal) {
    return (
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={rows} layout="vertical" margin={{ left: 10, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
          <XAxis type="number" stroke="#475569" fontSize={11} />
          <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={11} width={100} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#1e293b40' }} />
          <Bar dataKey="count" fill={color} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={rows} margin={{ left: 10, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis dataKey="name" stroke="#64748b" fontSize={10} angle={-30} textAnchor="end" height={60} />
        <YAxis stroke="#475569" fontSize={11} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#1e293b40' }} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {rows.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SeverityPieChart({ data }: { data: CategoryBreakdown[] }) {
  if (!data || data.length === 0) return <NoData message="No severity data available in this dataset." />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2}>
          {data.map((r, i) => (
            <Cell key={r.name} fill={getSeverityColor(r.name, i)} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function DupStatusChart({ unique, duplicate }: { unique: number; duplicate: number }) {
  const rows = [
    { name: 'Unique', value: unique, fill: '#10b981' },
    { name: 'Duplicate', value: duplicate, fill: '#f59e0b' },
  ];
  if (unique === 0 && duplicate === 0) return <NoData message="No data available." />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2}>
          {rows.map((r) => <Cell key={r.name} fill={r.fill} />)}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function TimelineChart({ data }: { data: AnalyticsSummary['timeline'] }) {
  if (!data || data.length === 0) return <NoData message="Timeline unavailable — no timestamp field detected." />;
  const rows = data.slice(-60);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={rows} margin={{ left: 0, right: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="timestamp" stroke="#475569" fontSize={10} tick={{ fill: '#475569' }} />
        <YAxis stroke="#475569" fontSize={11} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line type="monotone" dataKey="count" stroke="#06b6d4" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BeforeAfterChart({ before, after }: { before: number; after: number }) {
  const rows = [
    { name: 'Before Dedup', value: before, fill: '#f59e0b' },
    { name: 'After Dedup', value: after, fill: '#10b981' },
  ];
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={rows} margin={{ left: 10, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
        <YAxis stroke="#475569" fontSize={11} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#1e293b40' }} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {rows.map((r) => <Cell key={r.name} fill={r.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
