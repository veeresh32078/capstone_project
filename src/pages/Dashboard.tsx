import { Activity, Bell, Copy, Database, Layers, Flame } from 'lucide-react';
import { useDataset } from '@/context/DatasetContext';
import StatCard from '@/components/StatCard';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import DatasetProfilePanel from '@/components/DatasetProfilePanel';
import AnalysisDetails from '@/components/AnalysisDetails';
import { CategoryBarChart, SeverityPieChart, DupStatusChart, TimelineChart } from '@/components/Charts';
import type { PageKey } from '@/components/Sidebar';

export default function Dashboard({ onNavigate }: { onNavigate: (p: PageKey) => void }) {
  const { analytics, meta } = useDataset();

  return (
    <div>
      <PageHeader
        title="Security Operations Dashboard"
        description={meta ? `Live analytics for ${meta.fileName}` : 'Overview of security alert analytics'}
      />
      <EmptyState onNavigate={onNavigate}>
        {analytics && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              <StatCard label="Total Records" value={analytics.totalRecords.toLocaleString()} icon={Bell} accent="cyan" />
              <StatCard label="Unique Records" value={analytics.uniqueRecords.toLocaleString()} icon={Activity} accent="emerald" />
              <StatCard label="Duplicate Records" value={analytics.duplicateRecords.toLocaleString()} icon={Copy} accent="amber" />
              <StatCard label="Event Types" value={analytics.numEventTypes.toString()} icon={Layers} accent="violet" />
              <StatCard label="Sources" value={analytics.numSources.toString()} icon={Database} accent="blue" />
              <StatCard label="Active Incidents" value={analytics.activeIncidents.toLocaleString()} icon={Flame} accent="red" />
            </div>

            <div className="mb-6">
              <DatasetProfilePanel />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              {analytics.hasSource && (
                <ChartCard title="Alerts by Source">
                  <CategoryBarChart data={analytics.bySource} horizontal color="#06b6d4" />
                </ChartCard>
              )}
              {analytics.hasSeverity && (
                <ChartCard title="Severity Distribution">
                  <SeverityPieChart data={analytics.bySeverity} />
                </ChartCard>
              )}
              <ChartCard title="Unique vs Duplicate">
                <DupStatusChart unique={analytics.uniqueRecords} duplicate={analytics.duplicateRecords} />
              </ChartCard>
              {analytics.hasTimestamp && (
                <ChartCard title="Alert Timeline">
                  <TimelineChart data={analytics.timeline} />
                </ChartCard>
              )}
              {analytics.hasSourceIp && (
                <ChartCard title="Top Source IPs">
                  <CategoryBarChart data={analytics.topSourceIps} color="#ef4444" />
                </ChartCard>
              )}
              {analytics.hasEventType && (
                <ChartCard title="Event Type / Category Distribution">
                  <CategoryBarChart data={analytics.byEventType} />
                </ChartCard>
              )}
              {analytics.hasProtocol && (
                <ChartCard title="Protocol Distribution">
                  <CategoryBarChart data={analytics.byProtocol} color="#10b981" />
                </ChartCard>
              )}
              {analytics.hasLabel && (
                <ChartCard title="Label Distribution">
                  <CategoryBarChart data={analytics.byLabel} color="#8b5cf6" />
                </ChartCard>
              )}
            </div>

            <div className="mb-6">
              <AnalysisDetails />
            </div>

            {analytics.insights.length > 0 && (
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5">
                <h3 className="text-sm font-medium text-slate-200 mb-3">Dataset Insights</h3>
                <ul className="space-y-2">
                  {analytics.insights.map((insight, i) => (
                    <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                      <span className="text-cyan-400 mt-0.5">•</span>
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </EmptyState>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5">
      <h3 className="text-sm font-medium text-slate-300 mb-4">{title}</h3>
      {children}
    </div>
  );
}
