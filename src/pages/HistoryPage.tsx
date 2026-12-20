import { Link } from 'react-router-dom';
import { History as HistoryIcon, Trash2 } from 'lucide-react';
import type { HistoryEntry } from '@/lib/comparison';
import { deleteHistoryEntry } from '@/lib/comparison';
import { SeverityBars } from '@/components/ui';
import { EmptyState } from '@/components/ui';

export default function HistoryPage({
  history,
  onChanged,
}: {
  history: HistoryEntry[];
  onChanged: () => void;
}) {
  function remove(id: string) {
    if (!window.confirm('Delete this comparison permanently? This cannot be undone.')) return;
    deleteHistoryEntry(id);
    onChanged();
  }

  if (history.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900">History</h1>
        <EmptyState
          icon={HistoryIcon}
          title="No comparisons saved yet"
          message="Every comparison you run is saved right here in this browser so you can revisit it anytime."
          action={<Link to="/compare" className="btn-primary">Start New Comparison</Link>}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900">History</h1>
          <p className="mt-1 text-sm text-navy-500">
            {history.length} saved comparison{history.length === 1 ? '' : 's'} · stored privately in this browser
          </p>
        </div>
      </div>

      <ul className="space-y-3">
        {history.map((h) => {
          const rank = ['informational', 'moderate', 'important', 'critical'] as const;
          let best = 0;
          for (const c of h.changes) best = Math.max(best, rank.indexOf(c.severity));
          return (
            <li key={h.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <Link to={`/history/${h.id}`} className="group flex min-w-0 items-center gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-50">
                  <HistoryIcon className="h-5 w-5 text-electric-600" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900 group-hover:text-electric-700">
                    {h.prevName} <span className="text-navy-300">vs</span> {h.newName}
                  </p>
                  <p className="mt-0.5 text-xs text-navy-400">
                    {new Date(h.createdAt).toLocaleString()} · {h.changes.length} difference{h.changes.length === 1 ? '' : 's'} ·{' '}
                    {h.usedAI ? 'AI-explained' : 'demo mode (local analysis)'}
                  </p>
                </div>
              </Link>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <div className="flex items-center gap-2 text-xs text-navy-400">
                  <SeverityBars severity={rank[best]} />
                  {rank[best][0].toUpperCase() + rank[best].slice(1)}
                </div>
                <div className="flex items-center gap-2">
                  <Link to={`/history/${h.id}`} className="btn-secondary !px-3.5 !py-1.5 text-xs">Open</Link>
                  <button
                    onClick={() => remove(h.id)}
                    className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 transition-colors hover:bg-rose-100"
                    title="Delete comparison"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
