export type Severity = 'informational' | 'moderate' | 'important' | 'critical';

export type ChangeKind =
  | 'addition'
  | 'removal'
  | 'number'
  | 'date'
  | 'price'
  | 'condition'
  | 'deadline';

export interface Change {
  id: string;
  kind: ChangeKind;
  severity: Severity;
  /** Short title, e.g. "Price increased from $120 to $150" */
  title: string;
  /** Verbatim previous text snippet */
  before: string;
  /** Verbatim new text snippet */
  after: string;
  /** Line (1-based) in previous doc, where relevant */
  lineBefore?: number;
  lineAfter?: number;
}

export interface Impact {
  whatChanged: string;
  whyItMatters: string;
  consequence: string;
  verify: string;
  action: string;
  severity: Severity;
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  prevName: string;
  newName: string;
  prevText: string;
  newText: string;
  changes: Change[];
  impacts: Impact[];
  summary: string;
  questions: string[];
  dates: string[];
  actions: string[];
  usedAI: boolean;
}

export const KIND_LABELS: Record<ChangeKind, string> = {
  addition: 'Added content',
  removal: 'Removed content',
  number: 'Modified number',
  date: 'Changed date',
  price: 'Changed price',
  condition: 'Changed condition',
  deadline: 'Changed deadline',
};

export const SEVERITY_ORDER: Severity[] = ['informational', 'moderate', 'important', 'critical'];

export const SEVERITY_META: Record<Severity, { label: string; classes: string; dot: string }> = {
  informational: {
    label: 'Informational',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  },
  moderate: {
    label: 'Moderate',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  important: {
    label: 'Important',
    classes: 'bg-orange-50 text-orange-800 border-orange-200',
    dot: 'bg-orange-500',
  },
  critical: {
    label: 'Critical',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-500',
  },
};
