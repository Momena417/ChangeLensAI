import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Trash2 } from 'lucide-react';
import type { HistoryEntry } from '@/lib/comparison';
import { deleteHistoryEntry } from '@/lib/comparison';
import ResultsPage from '@/pages/ResultsPage';
import { EmptyState } from '@/components/ui';

export default function HistoryDetailPage({
  history,
  onDeleted,
}: {
  history: HistoryEntry[];
  onDeleted: () => void;
}) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const entry = history.find((h) => h.id === id);

  if (!entry) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Report not found"
        message="This comparison is no longer saved. It may have been deleted, or saved in another browser."
        action={<Link to="/history" className="btn-secondary">Back to History</Link>}
      />
    );
  }

  function remove() {
    if (!entry) return;
    if (!window.confirm('Delete this comparison permanently? This cannot be undone.')) return;
    deleteHistoryEntry(entry.id);
    onDeleted();
    navigate('/history');
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/history" className="flex items-center gap-1.5 text-sm font-semibold text-navy-500 hover:text-navy-800">
          <ArrowRight className="h-4 w-4 rotate-180" />
          Back to History
        </Link>
        <button onClick={remove} className="btn-secondary !border-rose-200 !bg-rose-50 !py-2 !text-rose-700 hover:!bg-rose-100">
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      </div>
      <ResultsPage data={{ entry, usedAI: entry.usedAI, aiError: null, overall: overallOf(entry) }} />
    </div>
  );
}

function overallOf(h: HistoryEntry) {
  const rank = ['informational', 'moderate', 'important', 'critical'] as const;
  let best = 0;
  for (const c of h.changes) best = Math.max(best, rank.indexOf(c.severity));
  return rank[best];
}
