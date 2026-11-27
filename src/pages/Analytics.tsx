import { useDataset } from '@/context/DatasetContext';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import StatCard from '@/components/StatCard';
import { CategoryBarChart, SeverityPieChart, TimelineChart } from '@/components/Charts';
import { Bell, Percent, Activity, Network } from 'lucide-react';
import type { PageKey } from '@/components/Sidebar';

export default function Analytics({ onNavigate }: { onNavigate: (p: PageKey) => void }) {
  const { analytics } = useDataset();

  return (
    <div>
      <PageHeader title="Analytics" description="Deep-dive analytics computed entirely from the uploaded dataset." />
      <EmptyState onNavigate={onNavigate}>
        {analytics && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatCard label="Record Volume" value={analytics.totalRecords.toLocaleString()} icon={Bell} accent="cyan" />
              <StatCard label="Duplicate %" value={`${analytics.duplicateRate.toFixed(2)}%`} icon={Percent} accent="amber" />
              <StatCard label="Event Types" value={analytics.numEventTypes.toString()} icon={Activity} accent="emerald" />
              <StatCard label="Source IPs" value={analytics.topSourceIps.length.toString()} icon={Network} accent="blue" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {analytics.hasTimestamp && (
                <ChartCard title="Record Volume Timeline">
                  <TimelineChart data={analytics.timeline} />
                </ChartCard>
              )}
              {analytics.hasSeverity && (
                <ChartCard title="Severity Distribution">
                  <SeverityPieChart data={analytics.bySeverity} />
                </ChartCard>
              )}
              {analytics.hasSource && (
                <ChartCard title="Source Distribution">
                  <CategoryBarChart data={analytics.bySource} horizontal color="#06b6d4" />
                </ChartCard>
              )}
              {analytics.hasEventType && (
                <ChartCard title="Event Type / Category Distribution">
                  <CategoryBarChart data={analytics.byEventType} />
                </ChartCard>
              )}
              {analytics.hasSourceIp && (
                <ChartCard title="Top Attacking IPs">
                  <CategoryBarChart data={analytics.topSourceIps} color="#ef4444" />
                </ChartCard>
              )}
              {analytics.hasDestinationIp && (
                <ChartCard title="Top Destination IPs">
                  <CategoryBarChart data={analytics.topDestinationIps} color="#f59e0b" />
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

            {analytics.insights.length > 0 && (
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 mt-6">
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
