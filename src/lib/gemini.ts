import type { Change, Impact } from './types';

const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export function getGeminiKey(): string {
  return localStorage.getItem('changelens.geminiKey') ?? '';
}

export function setGeminiKey(key: string) {
  if (key) localStorage.setItem('changelens.geminiKey', key);
  else localStorage.removeItem('changelens.geminiKey');
}

const SYSTEM_PROMPT = `You are ChangeLens AI, a careful assistant that explains differences between two versions of everyday documents (bills, agreements, notices, policies, quotations). You never give legal or financial advice and you never invent facts that are not visible in the supplied changes. Reply ONLY with valid JSON matching this shape:
{"impacts":[{"index":0,"whatChanged":"...","whyItMatters":"...","consequence":"...","verify":"...","action":"...","severity":"informational|moderate|important|critical"},{"index":1,...}],
"summary":"one short paragraph summarising all changes",
"questions":["question to ask the organization", "..."],
"dates":["any important dates mentioned","..."],
"actions":["recommended next step","..."]}
Rules: one impact object per supplied change, in order, with the same index. severity must classify how much this change could matter to an ordinary person. Plain, simple English. Max 2 sentences per field. Do not fabricate amounts, dates, or clauses that are not in the supplied text.`;

interface GeminiPart {
  text?: string;
}
interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  error?: { message?: string };
}

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

export interface AIResult {
  impacts: Impact[];
  summary: string;
  questions: string[];
  dates: string[];
  actions: string[];
}

export async function analyzeWithGemini(
  apiKey: string,
  changes: Change[],
): Promise<AIResult> {
  const changeList = changes
    .slice(0, 30)
    .map(
      (c, idx) =>
        `Change ${idx}: type=${c.kind}; previous=${truncate(JSON.stringify(c.before || '(none)'), 220)}; new=${truncate(JSON.stringify(c.after || '(none)'), 220)}`,
    )
    .join('\n');

  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [
      {
        role: 'user',
        parts: [{ text: `Detected changes between the previous and new document versions:\n\n${changeList}` }],
      },
    ],
    generationConfig: { temperature: 0.2, maxOutputTokens: 4096, responseMimeType: 'application/json' },
  };

  const res = await fetch(`${API_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let msg = `Gemini request failed (${res.status})`;
    try {
      const err: GeminiResponse = await res.json();
      if (err.error?.message) msg = err.error.message;
    } catch { /* keep default */ }
    throw new Error(msg);
  }

  const data: GeminiResponse = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  if (!text.trim()) throw new Error('Gemini returned an empty response.');

  let parsed: {
    impacts?: { index: number; whatChanged?: string; whyItMatters?: string; consequence?: string; verify?: string; action?: string; severity?: string }[];
    summary?: string;
    questions?: string[];
    dates?: string[];
    actions?: string[];
  };
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Could not read the AI response. Please try again.');
  }

  const validSeverities = ['informational', 'moderate', 'important', 'critical'];
  const impacts: Impact[] = changes.map((c, idx) => {
    const ai = parsed.impacts?.find((i) => i.index === idx) ?? parsed.impacts?.[idx];
    return {
      whatChanged: ai?.whatChanged || fallbackImpact(c).whatChanged,
      whyItMatters: ai?.whyItMatters || fallbackImpact(c).whyItMatters,
      consequence: ai?.consequence || fallbackImpact(c).consequence,
      verify: ai?.verify || fallbackImpact(c).verify,
      action: ai?.action || fallbackImpact(c).action,
      severity: validSeverities.includes(ai?.severity ?? '') ? (ai!.severity as Impact['severity']) : c.severity,
    };
  });

  return {
    impacts,
    summary: parsed.summary?.trim() || 'AI summary unavailable.',
    questions: Array.isArray(parsed.questions) ? parsed.questions.slice(0, 8) : [],
    dates: Array.isArray(parsed.dates) ? parsed.dates.slice(0, 8) : [],
    actions: Array.isArray(parsed.actions) ? parsed.actions.slice(0, 8) : [],
  };
}

function fallbackImpact(c: Change): Impact {
  return {
    whatChanged: c.title,
    whyItMatters: '',
    consequence: '',
    verify: '',
    action: '',
    severity: c.severity,
  };
}
