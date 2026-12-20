import type { Change, Severity } from '@/lib/types';
import { SEVERITY_META, SEVERITY_ORDER } from '@/lib/types';

export function SeverityBadge({ severity, size = 'md' }: { severity: Severity; size?: 'sm' | 'md' }) {
  const meta = SEVERITY_META[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${meta.classes} ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export function KindBadge({ kind, label }: { kind: string; label: string }) {
  const palette: Record<string, string> = {
    price: 'bg-electric-50 text-electric-800 border-electric-200',
    date: 'bg-teal-50 text-teal-800 border-teal-200',
    deadline: 'bg-orange-50 text-orange-800 border-orange-200',
    number: 'bg-sky-50 text-sky-800 border-sky-200',
    condition: 'bg-violet-50 text-violet-800 border-violet-200',
    addition: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    removal: 'bg-rose-50 text-rose-800 border-rose-200',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${palette[kind] ?? 'bg-slate-100 text-slate-700 border-slate-200'}`}>
      {label}
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-white/60 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50">
        <Icon className="h-7 w-7 text-navy-400" />
      </div>
      <h3 className="font-display text-base font-semibold text-navy-900">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-navy-500">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-label="Loading">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

export function SeverityBars({ severity }: { severity: Severity }) {
  const idx = SEVERITY_ORDER.indexOf(severity);
  return (
    <span className="inline-flex items-end gap-0.5" title={`Severity: ${SEVERITY_META[severity].label}`}>
      {SEVERITY_ORDER.map((s, i) => (
        <span
          key={s}
          className={`w-1 rounded-sm ${i <= idx ? SEVERITY_META[s].dot : 'bg-slate-200'}`}
          style={{ height: 4 + i * 3 }}
        />
      ))}
    </span>
  );
}

export function countBySeverity(changes: Change[]): Record<Severity, number> {
  const counts: Record<Severity, number> = { informational: 0, moderate: 0, important: 0, critical: 0 };
  for (const c of changes) counts[c.severity]++;
  return counts;
}
