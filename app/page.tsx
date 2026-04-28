import ActivityFeed from './components/ActivityFeed';
import { Activity as ActivityIcon, Terminal, ShieldCheck } from 'lucide-react';

export default function Home() {
  const tenantId = "tenant_prod_001";

  return (
    <main className="min-h-screen bg-[#0f172a] text-slate-200">
      <div className="max-w-3xl mx-auto pt-12 pb-20 px-4">
        <header className="mb-10 border-b border-slate-800 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-indigo-500/10 rounded-lg">
                <ActivityIcon className="text-indigo-400" size={28} />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white">Activity Feed</h1>
            </div>
            <p className="text-slate-400 flex items-center gap-2 text-sm">
              <Terminal size={14} className="text-emerald-400" />
              Real-time Tenant Isolation Engine
            </p>
          </div>
          
          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-700 px-3 py-1.5 rounded-md">
            <ShieldCheck size={14} className="text-indigo-400" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-300">
              ID: {tenantId}
            </span>
          </div>
        </header>

        <ActivityFeed tenantId={tenantId} />
      </div>
    </main>
  );
}