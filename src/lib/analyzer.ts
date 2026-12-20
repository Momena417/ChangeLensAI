import type { Change, Impact, Severity } from './types';
import { percentDelta } from './diffEngine';

const MONEY_RE = /[$€£₹]\s?\d|\d+\s?(?:usd|dollars?|euros?|pounds?|rupees?)/i;

function impactFor(change: Change): Impact {
  const { kind, before, after, severity } = change;
  switch (kind) {
    case 'price': {
      const pct = percentDelta(before, after);
      const dir = !isNaN(pct) && pct > 0 ? 'increased' : 'decreased';
      return {
        whatChanged: `A monetary amount changed from "${before || '(nothing)'}" to "${after || '(nothing)'}".`,
        whyItMatters:
          dir === 'increased'
            ? 'This looks like a cost increase. Even small percentage changes add up if this is a recurring bill or fee.'
            : 'This looks like a cost decrease, which may be good news — but check nothing was removed in exchange.',
        consequence:
          dir === 'increased'
            ? 'You may pay more than before. If this repeats monthly or yearly, budget for the new amount.'
            : 'You may pay less, or a service you previously paid for may have been reduced or removed.',
        verify: 'Confirm the reason for the change (tariff, rate, surcharge, or usage) and that old charges were not quietly replaced.',
        action:
          dir === 'increased'
            ? 'Check the tariff or rate section for the stated reason, and question any increase you did not agree to.'
            : 'Confirm the reduced amount still covers everything you expect.',
        severity,
      };
    }
    case 'deadline':
      return {
        whatChanged: `Deadline-related wording changed${before ? ` from "${before}"` : ''} to "${after || '(removed)'}".`,
        whyItMatters: 'Deadlines control when you can act. A moved or removed deadline can silently cut your window to respond, pay, appeal, or cancel.',
        consequence: 'If you rely on the old date, you could miss a payment, lose a discount, or forfeit a right to object.',
        verify: 'Find the exact new date or the removal of a date, and confirm it in writing with the organization if unclear.',
        action: 'Add the new date to your calendar now, with a reminder a few days earlier.',
        severity,
      };
    case 'date':
      return {
        whatChanged: `A date changed from "${before || '(nothing)'}" to "${after || '(nothing)'}".`,
        whyItMatters: 'Dates anchor commitments: when service starts or ends, when money is due, or when an offer expires.',
        consequence: 'Plans made around the old date (payments, travel, cancellations) may no longer line up.',
        verify: 'Which event does this date belong to, and does any other date in the document contradict it?',
        action: 'Update any personal reminders tied to the old date.',
        severity,
      };
    case 'number':
      return {
        whatChanged: `A number changed from "${before || '(nothing)'}" to "${after || '(nothing)'}".`,
        whyItMatters: 'Numbers in documents usually mean quantities, units, rates, or limits — each affects what you get or owe.',
        consequence: 'Your expectations about usage, limits, or quantities may no longer match reality.',
        verify: 'Whether this is a rate, a quantity, or a cap, and whether the arithmetic elsewhere in the document still adds up.',
        action: 'Recalculate any totals or budgets that depended on the old number.',
        severity,
      };
    case 'condition':
      return {
        whatChanged: `A condition or obligation was reworded${before ? ` from "${before}"` : ''} to "${after || '(removed)'}".`,
        whyItMatters: 'Condition words like must, shall, may not, or liable define who has to do what — small wording shifts can move obligations between you and the other party.',
        consequence: 'You might have taken on a new obligation, lost a protection, or gained a right — the wording decides.',
        verify: 'Read the full sentence around this change so the context is clear before judging it.',
        action: 'If the new wording is unclear or one-sided, ask the organization to explain it in plain language.',
        severity,
      };
    case 'removal':
      return {
        whatChanged: `Previously present text was removed: "${before}".`,
        whyItMatters: 'Removed text often used to be a right, a service, a discount, or a protection you had.',
        consequence: 'Something you previously relied on may no longer apply.',
        verify: 'What did this text guarantee, and does anything in the new version replace it?',
        action: 'If it protected you, ask the organization why it was removed and whether an equivalent exists.',
        severity,
      };
    case 'addition':
      return {
        whatChanged: `New text was added: "${after}".`,
        whyItMatters: 'Added text usually introduces a new term, fee, requirement, or disclosure that did not apply before.',
        consequence: 'There may be new obligations or new information you have not accounted for yet.',
        verify: 'Whether the addition creates an obligation for you or is simply new disclosure.',
        action: 'Read the added text in full and note any obligation it creates.',
        severity,
      };
    default:
      return {
        whatChanged: 'Text changed between the two versions.',
        whyItMatters: 'Any change in a formal document can alter your obligations or entitlements.',
        consequence: 'Depends on the context of the change.',
        verify: 'Read the surrounding section in both versions.',
        action: 'Review the highlighted difference and judge its relevance to you.',
        severity,
      };
  }
}

export interface Analysis {
  impacts: Impact[];
  summary: string;
  questions: string[];
  dates: string[];
  actions: string[];
}

const KIND_QUESTION: Partial<Record<Change['kind'], string>> = {
  price: 'What is the reason for the price change, and was I notified in advance?',
  deadline: 'What is the exact new deadline, and can it be extended?',
  date: 'Which event does this date refer to, and is it confirmed?',
  condition: 'Can you explain this clause in plain language and confirm my obligations?',
  removal: 'Why was this provision removed, and what replaces it?',
  addition: 'Does this new provision cost me anything or create obligations for me?',
  number: 'How is this figure calculated, and what does it include?',
};

export function analyzeLocally(changes: Change[]): Analysis {
  const impacts = changes.map(impactFor);

  const dates: string[] = [];
  const dateRe = /\b(?:\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:,?\s+\d{4})?)\b/gi;
  for (const c of changes) {
    for (const src of [c.before, c.after]) {
      for (const m of src.matchAll(dateRe)) {
        const d = m[0];
        if (!dates.includes(d)) dates.push(d);
      }
    }
  }

  const actions: string[] = [];
  const questions: string[] = [];
  const has = (kind: Change['kind']) => changes.some((c) => c.kind === kind);
  if (has('price')) actions.push('Review the changed amount and confirm you accept the new price before the next payment date.');
  if (has('deadline')) actions.push('Add every changed deadline to your calendar with an early reminder.');
  if (has('condition')) actions.push('Re-read each reworded condition in full and note anything that obligates you.');
  if (has('removal')) actions.push('List what was removed and ask whether an equivalent protection or service still exists.');
  if (has('date')) actions.push('Update personal reminders tied to changed dates.');
  for (const [kind, q] of Object.entries(KIND_QUESTION)) {
    if (has(kind as Change['kind'])) questions.push(q);
  }
  if (!actions.length) actions.push('Share the comparison with anyone else affected and keep both versions for your records.');
  if (!questions.length) questions.push('Can you confirm this is the complete set of changes between the two versions?');

  const nChanges = changes.length;
  const nCritical = changes.filter((c) => c.severity === 'critical').length;
  const nImportant = changes.filter((c) => c.severity === 'important').length;
  const prices = changes.filter((c) => c.kind === 'price');
  let priceLine = '';
  if (prices.length) {
    const ups = prices.filter((c) => {
      const p = percentDelta(c.before, c.after);
      return !isNaN(p) && p > 0;
    }).length;
    priceLine = ` ${prices.length} price change${prices.length > 1 ? 's were' : ' was'} detected${ups ? `, ${ups} of them higher than before` : ''}.`;
  }
  const summary =
    nChanges === 0
      ? 'The two versions appear to contain the same content; no differences were detected.'
      : `${nChanges} difference${nChanges > 1 ? 's were' : ' was'} detected between the two versions.${priceLine} ${
          nCritical ? `${nCritical} look${nCritical === 1 ? 's' : ''} critical` : nImportant ? `${nImportant} look${nImportant === 1 ? 's' : ''} important` : 'None look urgent'
        }, so review the highlighted items starting with the most severe.${MONEY_RE.test('') ? '' : ''}`;

  return { impacts, summary, questions, dates: dates.slice(0, 8), actions };
}

export function overallSeverity(impacts: Impact[]): Severity {
  const rank: Severity[] = ['informational', 'moderate', 'important', 'critical'];
  let best = 0;
  for (const i of impacts) best = Math.max(best, rank.indexOf(i.severity));
  return rank[best] ?? 'informational';
}
