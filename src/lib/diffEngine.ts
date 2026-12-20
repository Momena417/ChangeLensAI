import type { Change, ChangeKind, Severity } from './types';

interface Token {
  text: string;
  /** normalized form used for matching (lowercased, punctuation-insensitive) */
  norm: string;
  isPrice: boolean;
  isDate: boolean;
  isNumber: boolean;
  isDeadlineWord: boolean;
  isConditionWord: boolean;
}

const PRICE_RE = /^(?:[$€£₹]\s?\d[\d,.]*(?:\.\d+)?)$|^\d[\d,.]*(?:\.\d+)?\s?(?:usd|dollars?|euros?|pounds?|rupees?)$/i;
const MONTHS = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t)?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const DATE_RE = new RegExp(
  '^(?:\\d{1,2}[\\/.-]\\d{1,2}[\\/.-]\\d{2,4}' +
    '|\\d{4}-\\d{2}-\\d{2}' +
    '|\\d{1,2}(?:st|nd|rd|th)?[\\s,]+' + MONTHS + '\\.?[\\s,]*\\d{4}' +
    '|' + MONTHS + '\\.?[\\s,]+\\d{1,2}(?:st|nd|rd|th)?[\\s,]*\\d{4}' +
    '|\\d{1,2}(?:st|nd|rd|th)?[\\s,]+' + MONTHS + '\\.?)$',
  'i',
);
/** Multi-word date phrases get their spaces swapped for '~' so they behave as a single token. */
const DATE_PHRASE_RE = new RegExp(
  '\\b\\d{1,2}(?:st|nd|rd|th)?,?\\s+' + MONTHS + '\\.?(?:,?\\s+\\d{4})?\\b' +
    '|\\b' + MONTHS + '\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+\\d{4}\\b',
  'gi',
);

function joinDatePhrases(text: string): string {
  return text.replace(DATE_PHRASE_RE, (m) => m.replace(/\s+/g, '~'));
}

function unjoinDates(text: string): string {
  return text.replace(/~/g, ' ');
}

const DEADLINE_WORDS = /(?:deadline|due|expiry|expire|expires|cutoff|cut-off|last day|no later than|by the)\b/i;
const CONDITION_WORDS = /(?:shall|must|may not|will not|cannot|required to|entitled|liable|penalty|fee|charge|interest|terminate|termination|suspend|rescind|waive|refund|deposit|minimum|maximum|limit|notwithstanding|provided that|subject to|unless|however)/i;

function normalizeWord(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9$€£₹.,\/\-:\s%]/g, '').trim();
}

function tokenize(text: string): Token[] {
  // Each match is a word plus its trailing whitespace, so reconstructed text keeps spaces.
  const parts = text.match(/\S+\s*|\s+/g) ?? [];
  const tokens: Token[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      // Leading whitespace with no word before it: attach to nothing, skip.
      continue;
    }
    const word = part.trim();
    const norm = normalizeWord(word.replace(/~/g, ' '));
    const trimmed = word.replace(/~/g, ' ');
    const isPrice = PRICE_RE.test(trimmed);
    const isDate = !isPrice && DATE_RE.test(trimmed);
    const trailing = trimmed.replace(/[.,;:]$/, '');
    const isNumber = !isPrice && !isDate && /^[-+]?[$€£₹]?\d[\d,.]*%?$/.test(trailing);
    tokens.push({
      text: part,
      norm,
      isPrice,
      isDate,
      isNumber,
      isDeadlineWord: DEADLINE_WORDS.test(word),
      isConditionWord: CONDITION_WORDS.test(word),
    });
  }
  return tokens;
}

function meaningful(t: Token): boolean {
  return t.norm !== '';
}

/** Classic LCS-based word diff producing aligned diff items. */
export type DiffOp =
  | { type: 'equal'; tokens: Token[] }
  | { type: 'insert'; tokens: Token[] }
  | { type: 'delete'; tokens: Token[] }
  | { type: 'replace'; before: Token[]; after: Token[] };

export function diffTokens(a: Token[], b: Token[]): DiffOp[] {
  const A = a.filter(meaningful);
  const B = b.filter(meaningful);
  const n = A.length;
  const m = B.length;
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = A[i].norm === B[j].norm ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops: DiffOp[] = [];
  const flushDel = (buf: Token[]) => { if (buf.length) ops.push({ type: 'delete', tokens: buf }); };
  const flushIns = (buf: Token[]) => { if (buf.length) ops.push({ type: 'insert', tokens: buf }); };
  let delBuf: Token[] = [];
  let insBuf: Token[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (A[i].norm === B[j].norm) {
      flushDel(delBuf); flushIns(insBuf); delBuf = []; insBuf = [];
      ops.push({ type: 'equal', tokens: [A[i]] });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      delBuf.push(A[i++]);
    } else {
      insBuf.push(B[j++]);
    }
  }
  while (i < n) delBuf.push(A[i++]);
  while (j < m) insBuf.push(B[j++]);
  flushDel(delBuf); flushIns(insBuf);
  return ops;
}

/** Collapse consecutive delete/insert pairs into replace ops. */
function coalesce(ops: DiffOp[]): DiffOp[] {
  const out: DiffOp[] = [];
  for (const op of ops) {
    const last = out[out.length - 1];
    if (op.type === 'delete' && last?.type === 'delete') {
      last.tokens.push(...op.tokens);
      continue;
    }
    if (op.type === 'insert' && last?.type === 'insert') {
      last.tokens.push(...op.tokens);
      continue;
    }
    out.push(op);
  }
  const merged: DiffOp[] = [];
  for (let k = 0; k < out.length; k++) {
    const cur = out[k];
    const next = out[k + 1];
    if (cur.type === 'delete' && next?.type === 'insert') {
      merged.push({ type: 'replace', before: cur.tokens, after: next.tokens });
      k++;
    } else if (cur.type === 'insert' && next?.type === 'delete') {
      merged.push({ type: 'replace', before: next.tokens, after: cur.tokens });
      k++;
    } else {
      merged.push(cur);
    }
  }
  return merged;
}

function classifyReplace(before: Token[], after: Token[]): ChangeKind {
  if (before.some((t) => t.isPrice) || after.some((t) => t.isPrice)) return 'price';
  if (before.some((t) => t.isDate) || after.some((t) => t.isDate)) return 'date';
  if (before.some((t) => t.isDeadlineWord) || after.some((t) => t.isDeadlineWord)) return 'deadline';
  if (before.some((t) => t.isNumber) && after.some((t) => t.isNumber)) return 'number';
  if (before.some((t) => t.isConditionWord) || after.some((t) => t.isConditionWord)) return 'condition';
  return 'condition';
}

function classifyInsert(tokens: Token[]): ChangeKind {
  if (tokens.some((t) => t.isDeadlineWord)) return 'deadline';
  if (tokens.some((t) => t.isConditionWord)) return 'condition';
  return 'addition';
}

function tokensToText(tokens: Token[]): string {
  return unjoinDates(tokens.map((t) => t.text).join('')).replace(/\s+/g, ' ').trim();
}

function severityFor(kind: ChangeKind, before: string, after: string): Severity {
  const pct = percentDelta(before, after);
  switch (kind) {
    case 'price': {
      const n = Math.abs(pct);
      if (n >= 25) return 'critical';
      if (n >= 8) return 'important';
      return 'moderate';
    }
    case 'deadline':
      return 'important';
    case 'date':
      return 'moderate';
    case 'number': {
      const n = Math.abs(pct);
      if (n >= 50) return 'important';
      if (n >= 10) return 'moderate';
      return 'informational';
    }
    case 'condition':
      return 'important';
    case 'removal':
      return 'important';
    case 'addition':
      return 'informational';
    default:
      return 'informational';
  }
}

export function percentDelta(before: string, after: string): number {
  const parse = (s: string) => {
    const m = s.replace(/[$€£₹,]/g, '').match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : NaN;
  };
  const a = parse(before);
  const b = parse(after);
  if (isNaN(a) || isNaN(b) || a === 0) return NaN;
  return ((b - a) / Math.abs(a)) * 100;
}

const MAX_CHANGE_FRAGMENTS = 400;

export interface DiffResult {
  changes: Change[];
  ops: DiffOp[];
}

export function compareTexts(prevText: string, newText: string): DiffResult {
  const prevClean = prevText.replace(/\r\n/g, '\n').trim();
  const newClean = newText.replace(/\r\n/g, '\n').trim();
  if (!prevClean && !newClean) return { changes: [], ops: [] };

  const ops = coalesce(diffTokens(tokenize(joinDatePhrases(prevClean)), tokenize(joinDatePhrases(newClean))));
  const changes: Change[] = [];
  let counter = 0;

  for (const op of ops) {
    if (op.type === 'equal') continue;
    counter++;
    if (changes.length >= MAX_CHANGE_FRAGMENTS) break;

    if (op.type === 'replace') {
      const before = tokensToText(op.before);
      const after = tokensToText(op.after);
      const kind = classifyReplace(op.before, op.after);
      changes.push({
        id: `c${counter}`,
        kind,
        severity: severityFor(kind, before, after),
        title: titleFor(kind, before, after),
        before,
        after,
      });
    } else if (op.type === 'insert') {
      const after = tokensToText(op.tokens);
      const kind = classifyInsert(op.tokens);
      changes.push({
        id: `c${counter}`,
        kind,
        severity: severityFor(kind, '', after),
        title: kind === 'addition' ? 'New content added' : titleFor(kind, '', after),
        before: '',
        after,
      });
    } else if (op.type === 'delete') {
      const before = tokensToText(op.tokens);
      const kind: ChangeKind = op.tokens.some((t) => t.isDeadlineWord) ? 'deadline' : 'removal';
      changes.push({
        id: `c${counter}`,
        kind,
        severity: severityFor(kind, before, ''),
        title: kind === 'removal' ? 'Content removed' : titleFor(kind, before, ''),
        before,
        after: '',
      });
    }
  }

  return { changes, ops };
}

function titleFor(kind: ChangeKind, before: string, after: string): string {
  const pct = percentDelta(before, after);
  const pctLabel = !isNaN(pct) && pct !== 0 ? ` (${pct > 0 ? '+' : ''}${pct.toFixed(1)}%)` : '';
  switch (kind) {
    case 'price':
      return `Price changed from "${before}" to "${after}"${pctLabel}`;
    case 'date':
      return `Date changed from "${before}" to "${after}"`;
    case 'deadline':
      return before && after
        ? `Deadline changed from "${before}" to "${after}"`
        : before
          ? `Deadline wording removed: "${before}"`
          : `New deadline wording: "${after}"`;
    case 'number':
      return `Number changed from "${before}" to "${after}"${pctLabel}`;
    case 'condition':
      return before && after
        ? `Condition reworded: "${before}" became "${after}"`
        : 'Condition changed';
    case 'addition':
      return 'New content added';
    case 'removal':
      return 'Content removed';
    default:
      return 'Text changed';
  }
}
