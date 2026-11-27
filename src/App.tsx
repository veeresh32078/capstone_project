import { useState } from 'react';
import { DatasetProvider } from '@/context/DatasetContext';
import Sidebar, { type PageKey } from '@/components/Sidebar';
import Header from '@/components/Header';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Upload from '@/pages/Upload';
import Alerts from '@/pages/Alerts';
import Deduplication from '@/pages/Deduplication';
import Analytics from '@/pages/Analytics';
import Incidents from '@/pages/Incidents';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';

function AppShell({ onLogout }: { onLogout: () => void }) {
  const [page, setPage] = useState<PageKey>('dashboard');
  const [search, setSearch] = useState('');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex">
      <Sidebar active={page} onNavigate={setPage} onLogout={onLogout} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onNavigate={setPage} search={search} onSearchChange={setSearch} />
        <main className="flex-1 p-6 overflow-x-hidden">
          {page === 'dashboard' && <Dashboard onNavigate={setPage} />}
          {page === 'upload' && <Upload onNavigate={setPage} />}
          {page === 'alerts' && <Alerts onNavigate={setPage} search={search} />}
          {page === 'deduplication' && <Deduplication onNavigate={setPage} />}
          {page === 'analytics' && <Analytics onNavigate={setPage} />}
          {page === 'incidents' && <Incidents onNavigate={setPage} />}
          {page === 'reports' && <Reports onNavigate={setPage} />}
          {page === 'settings' && <Settings />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [authed, setAuthed] = useState(false);

  if (!authed) {
    return <Login onLogin={() => setAuthed(true)} />;
  }

  return (
    <DatasetProvider>
      <AppShell onLogout={() => setAuthed(false)} />
    </DatasetProvider>
  );
}
