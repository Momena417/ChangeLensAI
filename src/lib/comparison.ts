import type { Change, HistoryEntry, Impact } from './types';
import { compareTexts } from './diffEngine';
import { analyzeLocally, overallSeverity } from './analyzer';
import { analyzeWithGemini, getGeminiKey } from './gemini';

const HISTORY_KEY = 'changelens.history';

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(entry: HistoryEntry) {
  const history = loadHistory();
  history.unshift(entry);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 100)));
  } catch (e) {
    console.error('Failed to save history', e);
  }
}

export function deleteHistoryEntry(id: string) {
  const history = loadHistory().filter((h) => h.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to update history', e);
  }
}

export type AnalyzePhase = 'idle' | 'diffing' | 'analyzing' | 'ai' | 'done';

export interface CompareOutcome {
  entry: HistoryEntry;
  usedAI: boolean;
  aiError: string | null;
  criticalCount: number;
  overall: Impact['severity'];
}

export async function runComparison(
  prevName: string,
  newName: string,
  prevText: string,
  newText: string,
  onPhase?: (phase: AnalyzePhase) => void,
): Promise<CompareOutcome> {
  onPhase?.('diffing');
  await new Promise((r) => setTimeout(r, 450));
  const { changes } = compareTexts(prevText, newText);

  const local = analyzeLocally(changes);
  let impacts: Impact[] = local.impacts;
  let summary = local.summary;
  let questions = local.questions;
  let dates = local.dates;
  let actions = local.actions;
  let usedAI = false;
  let aiError: string | null = null;

  const apiKey = getGeminiKey();
  if (apiKey && changes.length > 0) {
    try {
      onPhase?.('ai');
      const ai = await analyzeWithGemini(apiKey, changes);
      impacts = ai.impacts;
      summary = ai.summary;
      questions = ai.questions.length ? ai.questions : local.questions;
      dates = ai.dates.length ? ai.dates : local.dates;
      actions = ai.actions.length ? ai.actions : local.actions;
      usedAI = true;
    } catch (e) {
      aiError = e instanceof Error ? e.message : 'AI analysis failed.';
      console.warn('Falling back to local analysis:', aiError);
    }
  }

  onPhase?.('done');
  const entry: HistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    prevName,
    newName,
    prevText,
    newText,
    changes,
    impacts,
    summary,
    questions,
    dates,
    actions,
    usedAI,
  };
  saveHistoryEntry(entry);
  return {
    entry,
    usedAI,
    aiError,
    criticalCount: changes.filter((c) => c.severity === 'critical').length,
    overall: overallSeverity(impacts),
  };
}

export type { Change, Impact, HistoryEntry };
