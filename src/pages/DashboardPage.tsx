import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BarChart3, Eye, FileCheck2, FileDiff, FlaskConical, GitCompareArrows, History as HistoryIcon, Play, ShieldCheck,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Legend,
} from 'recharts';
import type { HistoryEntry } from '@/lib/comparison';
import type { Severity } from '@/lib/types';
import { EmptyState, SeverityBars } from '@/components/ui';

export default function DashboardPage({
  history,
  onDemo,
}: {
  history: HistoryEntry[];
  onDemo: () => void;
}) {
  const stats = useMemo(() => {
    const totalComparisons = history.length;
    const totalChanges = history.reduce((n, h) => n + h.changes.length, 0);
    const importantChanges = history.reduce(
      (n, h) => n + h.changes.filter((c) => c.severity === 'critical' || c.severity === 'important').length,
      0,
    );
    const reports = history.filter((h) => h.changes.length > 0).length;
    return { totalComparisons, totalChanges, importantChanges, reports };
  }, [history]);

  const severityData = useMemo(() => {
    const buckets: Record<Severity, number> = { informational: 0, moderate: 0, important: 0, critical: 0 };
    for (const h of history) for (const c of h.changes) buckets[c.severity]++;
    return (['critical', 'important', 'moderate', 'informational'] as Severity[])
      .map((s) => ({ name: s[0].toUpperCase() + s.slice(1), value: buckets[s] }))
      .filter((d) => d.value > 0);
  }, [history]);

  const kindData = useMemo(() => {
    const map = new Map<string, number>();
    for (const h of history) for (const c of h.changes) map.set(c.kind, (map.get(c.kind) ?? 0) + 1);
    const palette: Record<string, string> = {
      price: '#1b6cf5', deadline: '#f97316', date: '#14b8a6', number: '#0ea5e9',
      condition: '#8b5cf6', addition: '#10b981', removal: '#f43f5e',
    };
    return [...map.entries()]
      .map(([kind, count]) => ({ name: kind[0].toUpperCase() + kind.slice(1), count, fill: palette[kind] ?? '#64748b' }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [history]);

  const hasData = history.length > 0;
  const recent = history.slice(0, 5);

  const SEVERITY_COLORS: Record<string, string> = {
    Critical: '#f43f5e', Important: '#f97316', Moderate: '#f59e0b', Informational: '#94a3b8',
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl bg-navy-900 relative animate-fade-up">
        <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(600px 300px at 85% -10%, rgba(139,92,246,0.5), transparent), radial-gradient(500px 280px at 10% 110%, rgba(27,108,245,0.55), transparent)' }} />
        <div className="relative px-6 py-10 sm:px-10 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-electric-300">Welcome back</p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Never miss what changed, what matters, or what you need to do next.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-navy-200 sm:text-base">
            Compare two versions of any bill, agreement, notice, policy or quotation. ChangeLens finds the differences,
            explains the impact in plain language, and hands you a clear action list.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/compare" className="btn-primary">
              <Play className="h-4 w-4" />
              Start New Comparison
            </Link>
            <button onClick={onDemo} className="btn-secondary !border-navy-700 !bg-navy-800 !text-white hover:!bg-navy-700">
              <FlaskConical className="h-4 w-4 text-electric-300" />
              Try Demo
            </button>
          </div>
          <p className="mt-5 flex items-center gap-1.5 text-xs text-navy-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            No sign-up needed. Documents stay in your browser.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={GitCompareArrows} label="Total Comparisons" value={stats.totalComparisons} />
        <StatCard icon={Eye} label="Important Changes Detected" value={stats.importantChanges} accent="text-orange-600 bg-orange-50" />
        <StatCard icon={FileCheck2} label="Reports Generated" value={stats.reports} accent="text-emerald-600 bg-emerald-50" />
        <StatCard icon={FileDiff} label="Total Differences Found" value={stats.totalChanges} accent="text-violet2-600 bg-violet-50" />
      </div>

      {!hasData ? (
        <EmptyState
          icon={BarChart3}
          title="Your dashboard is waiting for its first comparison"
          message="Run a comparison — or press Try Demo to load two electricity bills with the same usage but a very different total — and this page will fill with insights and charts."
          action={<Link to="/compare" className="btn-primary">Start New Comparison</Link>}
        />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-5">
            <section className="card p-5 sm:p-6 lg:col-span-3">
              <h2 className="font-display text-base font-bold text-navy-900">Changes by Type</h2>
              <p className="text-xs text-navy-400">What kinds of differences your documents tend to have</p>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={kindData} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(27,108,245,0.06)' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                      {kindData.map((d) => (
                        <Cell key={d.name} fill={d.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="card p-5 sm:p-6 lg:col-span-2">
              <h2 className="font-display text-base font-bold text-navy-900">Severity Mix</h2>
              <p className="text-xs text-navy-400">How urgent your detected changes are</p>
              {severityData.length === 0 ? (
                <p className="mt-8 text-sm text-navy-400">No changes detected yet.</p>
              ) : (
                <div className="mt-2 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={severityData} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="78%" paddingAngle={3} strokeWidth={2}>
                        {severityData.map((d) => (
                          <Cell key={d.name} fill={SEVERITY_COLORS[d.name] ?? '#94a3b8'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>

          <section className="card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-navy-900">Recent Comparison History</h2>
              <Link to="/history" className="flex items-center gap-1 text-xs font-semibold text-electric-600 hover:text-electric-700">
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="text-sm text-navy-400">Nothing here yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recent.map((h) => (
                  <li key={h.id}>
                    <Link to={`/history/${h.id}`} className="flex items-center justify-between gap-4 py-3 transition-colors hover:bg-slate-50/80">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-electric-50">
                          <HistoryIcon className="h-4 w-4 text-electric-600" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy-900">
                            {h.prevName} <span className="text-navy-300">vs</span> {h.newName}
                          </p>
                          <p className="text-xs text-navy-400">
                            {new Date(h.createdAt).toLocaleString()} · {h.changes.length} differences ·{' '}
                            {h.usedAI ? 'AI-explained' : 'demo mode'}
                          </p>
                        </div>
                      </div>
                      <SeverityBars severity={overallOf(h)} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function overallOf(h: HistoryEntry): Severity {
  const rank: Severity[] = ['informational', 'moderate', 'important', 'critical'];
  let best = 0;
  for (const c of h.changes) best = Math.max(best, rank.indexOf(c.severity));
  return rank[best];
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent = 'text-electric-600 bg-electric-50',
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="card flex items-center gap-4 p-5 transition-shadow hover:shadow-lift">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-2xl font-bold leading-none text-navy-900">{value.toLocaleString()}</p>
        <p className="mt-1 truncate text-xs font-medium text-navy-400">{label}</p>
      </div>
    </div>
  );
}
