import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, ArrowRight, Bot, CalendarDays, CheckCircle2, ClipboardList, Download,
  FileText, HelpCircle, Lightbulb, ListChecks,
} from 'lucide-react';
import type { Change, ChangeKind, Impact, Severity } from '@/lib/types';
import { KIND_LABELS } from '@/lib/types';
import type { HistoryEntry } from '@/lib/comparison';
import { downloadReport } from '@/lib/report';
import { KindBadge, SeverityBadge, SeverityBars, countBySeverity } from '@/components/ui';

interface ResultsData {
  entry: HistoryEntry;
  usedAI: boolean;
  aiError: string | null;
  overall: Severity;
}

export default function ResultsPage({ data }: { data: ResultsData | null }) {
  if (!data) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="font-display text-xl font-bold text-navy-900">No comparison yet</h1>
        <p className="mt-2 text-sm text-navy-500">Run a comparison first and its results will appear here.</p>
        <Link to="/compare" className="btn-primary mt-6">Go to Compare</Link>
      </div>
    );
  }
  return <ResultsView data={data} />;
}

function ResultsView({ data }: { data: ResultsData }) {
  const { entry, usedAI, aiError, overall } = data;
  const [filter, setFilter] = useState<Severity | 'all'>('all');
  const counts = countBySeverity(entry.changes);
  const visible: { change: Change; impact: Impact }[] = entry.changes
    .map((c, i) => ({ change: c, impact: entry.impacts[i] ?? fallbackImpact(c) }))
    .filter(({ change }) => filter === 'all' || change.severity === filter);

  return (
    <div className="space-y-6 animate-fade-up">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-electric-600">Comparison result</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900">
            {entry.prevName} <span className="text-navy-300">vs</span> {entry.newName}
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            {new Date(entry.createdAt).toLocaleString()} · {entry.changes.length} difference{entry.changes.length === 1 ? '' : 's'} found
            {' '}· {usedAI ? 'explained by Gemini AI' : 'local analysis — demo mode (no AI was used)'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => downloadReport(entry)} className="btn-secondary !py-2.5">
            <Download className="h-4 w-4" />
            Download Report
          </button>
          <Link to="/compare" className="btn-primary !py-2.5">
            New Comparison
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {usedAI && aiError && (
        <Notice tone="amber" icon={AlertTriangle} title="AI could not be reached — showing local analysis instead">
          {aiError} The results below come from the built-in local engine.
        </Notice>
      )}
      {!usedAI && (
        <Notice tone="blue" icon={Bot} title="Demo mode">
          This analysis was produced by ChangeLens's built-in local engine — no external AI model was used. Add a Gemini
          API key in AI Setup for AI-written explanations.
        </Notice>
      )}

      <SummaryCard entry={entry} overall={overall} counts={counts} />

      <section className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
            <FileText className="h-5 w-5 text-electric-600" />
            Detected Changes
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <FilterChip active={filter === 'all'} onClick={() => setFilter('all')} label={`All (${entry.changes.length})`} />
            {(['critical', 'important', 'moderate', 'informational'] as Severity[]).map((s) =>
              counts[s] > 0 ? (
                <FilterChip key={s} active={filter === s} onClick={() => setFilter(s)} label={`${s[0].toUpperCase()}${s.slice(1)} (${counts[s]})`} />
              ) : null,
            )}
          </div>
        </div>

        {entry.changes.length === 0 ? (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            No differences were detected — the two versions appear to say the same thing.
          </p>
        ) : visible.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-navy-500">
            No changes in this severity bucket. Choose another filter.
          </p>
        ) : (
          <ul className="space-y-3">
            {visible.map(({ change, impact }) => (
              <ChangeCard key={change.id + change.before + change.after} change={change} impact={impact} />
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <ActionsCard title="Recommended Next Steps" icon={ListChecks} items={entry.actions} accent="text-electric-600" />
        <ActionsCard title="Questions to Ask" icon={HelpCircle} items={entry.questions} accent="text-violet2-600" />
        <ActionsCard title="Dates to Remember" icon={CalendarDays} items={entry.dates.length ? entry.dates : ['No specific dates were found in the changes.']} accent="text-orange-600" plain={entry.dates.length === 0} />
        <ActionsCard title="Quick Checklist" icon={ClipboardList} items={quickChecklist(entry)} accent="text-emerald-600" />
      </div>

    </div>
  );
}

function fallbackImpact(c: Change): Impact {
  return { whatChanged: c.title, whyItMatters: '', consequence: '', verify: '', action: '', severity: c.severity };
}

function Notice({
  tone,
  icon: Icon,
  title,
  children,
}: {
  tone: 'blue' | 'amber';
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  const tones = {
    blue: 'border-electric-200 bg-electric-50 text-electric-900',
    amber: 'border-amber-200 bg-amber-50 text-amber-900',
  };
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <p><span className="font-semibold">{title}.</span> {children}</p>
    </div>
  );
}

function FilterChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
        active ? 'border-navy-900 bg-navy-900 text-white' : 'border-navy-200 bg-white text-navy-600 hover:border-navy-400'
      }`}
    >
      {label}
    </button>
  );
}

function SummaryCard({
  entry,
  overall,
  counts,
}: {
  entry: HistoryEntry;
  overall: Severity;
  counts: Record<Severity, number>;
}) {
  return (
    <section className="overflow-hidden rounded-2xl bg-navy-900 p-6 text-white shadow-lift sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-electric-300">Summary of changes</p>
          <p className="mt-2 text-sm leading-relaxed text-navy-100 sm:text-[15px]">{entry.summary}</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-navy-800 px-4 py-3">
          <SeverityBars severity={overall} />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-navy-300">Overall severity</p>
            <p className="text-sm font-bold">{overall[0].toUpperCase() + overall.slice(1)}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(['critical', 'important', 'moderate', 'informational'] as Severity[]).map((s) => (
          <div key={s} className="rounded-xl bg-navy-800/80 px-3.5 py-3">
            <p className="text-xl font-bold">{counts[s]}</p>
            <p className="text-[11px] font-medium capitalize text-navy-300">{s}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ChangeCard({ change, impact }: { change: Change; impact: Impact }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-card">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <KindBadge kind={change.kind} label={KIND_LABELS[change.kind]} />
            <SeverityBadge severity={change.severity} size="sm" />
          </div>
          <p className="mt-2 text-sm font-medium leading-snug text-navy-900">{impact.whatChanged || change.title}</p>
        </div>
        <SeverityBars severity={change.severity} />
      </button>
      <div className="grid gap-px bg-slate-100 text-[13px] leading-relaxed sm:grid-cols-2">
        <div className="bg-rose-50/60 px-4 py-3">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-rose-500">Previous</p>
          {change.before ? <p className="text-rose-900">{change.before}</p> : <p className="italic text-rose-400">nothing (text added)</p>}
        </div>
        <div className="bg-emerald-50/60 px-4 py-3">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600">New</p>
          {change.after ? <p className="text-emerald-900">{change.after}</p> : <p className="italic text-emerald-500">(text removed)</p>}
        </div>
      </div>
      {open && (
        <div className="space-y-2.5 border-t border-slate-100 bg-slate-50/70 px-4 py-4 text-[13px] leading-relaxed">
          <ImpactRow icon={Lightbulb} label="Why it might matter" text={impact.whyItMatters} />
          <ImpactRow icon={AlertTriangle} label="Practical consequence" text={impact.consequence} />
          <ImpactRow icon={CheckCircle2} label="What to verify" text={impact.verify} />
          <ImpactRow icon={ListChecks} label="Suggested action" text={impact.action} />
        </div>
      )}
      {!open && (
        <div className="border-t border-slate-100 px-4 py-2">
          <button onClick={() => setOpen(true)} className="text-xs font-semibold text-electric-600 hover:text-electric-700">
            Show impact explanation
          </button>
        </div>
      )}
    </li>
  );
}

function ImpactRow({ icon: Icon, label, text }: { icon: React.ComponentType<{ className?: string }>; label: string; text: string }) {
  if (!text) return null;
  return (
    <div className="flex gap-2.5">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" />
      <p><span className="font-semibold text-navy-800">{label}: </span><span className="text-navy-600">{text}</span></p>
    </div>
  );
}

function ActionsCard({
  title,
  icon: Icon,
  items,
  accent,
  plain = false,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: string[];
  accent: string;
  plain?: boolean;
}) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className={`flex items-center gap-2 font-display text-base font-bold text-navy-900 ${accent}`}>
        <Icon className="h-5 w-5" />
        {title}
      </h2>
      <ul className="mt-3.5 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-navy-700">
            {!plain && <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${accent.replace('text-', 'bg-')}`} />}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function quickChecklist(entry: HistoryEntry): string[] {
  const kinds = new Set(entry.changes.map((c) => c.kind as ChangeKind));
  const list: string[] = [];
  if (kinds.has('price')) list.push('Confirm the new total is correct and expected before the next payment.');
  if (kinds.has('deadline') || kinds.has('date')) list.push('Put every changed date in your calendar with a reminder.');
  if (kinds.has('condition')) list.push('Read each reworded clause in full — obligations may have shifted.');
  if (kinds.has('removal')) list.push('Note what was removed and ask whether anything replaces it.');
  if (kinds.has('number')) list.push('Recalculate anything you budgeted using the old figures.');
  if (!list.length) list.push('Keep both versions of this document for your records.');
  list.push('Save or print the downloaded report for reference.');
  return list;
}
