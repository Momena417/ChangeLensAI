import { useState } from 'react';
import { AlertCircle, Bot, CheckCircle2, Eye, Info, KeyRound, ShieldCheck, Trash2 } from 'lucide-react';
import { getGeminiKey, setGeminiKey } from '@/lib/gemini';

export default function SettingsPage() {
  const [key, setKey] = useState(getGeminiKey());
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentlySet = Boolean(getGeminiKey());

  function save() {
    const trimmed = key.trim();
    if (trimmed && !/^[\w-]{20,}$/.test(trimmed)) {
      setError('That does not look like a valid Gemini API key. Keys are long strings of letters, numbers, dashes and underscores.');
      return;
    }
    setError(null);
    setGeminiKey(trimmed);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function remove() {
    setKey('');
    setGeminiKey('');
    setError(null);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900">AI Setup</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-navy-500">
          Connect a Google Gemini API key to have detected changes explained by AI. Without a key, ChangeLens uses its
          built-in local analysis engine and clearly labels results as demo mode — everything still works.
        </p>
      </div>

      <section className="card p-6">
        <div className="flex items-start gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${currentlySet ? 'bg-emerald-50' : 'bg-navy-50'}`}>
            {currentlySet ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Bot className="h-5 w-5 text-navy-400" />}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base font-bold text-navy-900">Gemini API Key</h2>
            <p className={`text-xs font-semibold ${currentlySet ? 'text-emerald-600' : 'text-navy-400'}`}>
              {currentlySet ? 'AI mode is active — new comparisons will use Gemini.' : 'Not configured — running in demo mode (local analysis).'}
            </p>

            <label htmlFor="gemini-key" className="input-label mt-5 flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" />
              API key
            </label>
            <input
              id="gemini-key"
              type="password"
              autoComplete="off"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Paste your Gemini API key (AIza…)"
              className="w-full rounded-xl border border-navy-200 bg-slate-50/60 px-4 py-3 font-mono text-sm text-navy-800 placeholder:font-body placeholder:text-navy-300 focus:border-electric-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-100"
            />

            {error && (
              <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}
            {saved && !error && (
              <p className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {currentlySet ? 'Saved. AI mode will be used for your next comparison.' : 'Key removed. ChangeLens will use demo mode.'}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={save} className="btn-primary !py-2.5">Save Key</button>
              {currentlySet && (
                <button onClick={remove} className="btn-secondary !py-2.5 !text-rose-700 hover:!border-rose-300 hover:!bg-rose-50">
                  <Trash2 className="h-4 w-4" />
                  Remove Key
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
          <Info className="h-5 w-5 text-electric-600" />
          How to get a free key
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-navy-600">
          <li>Visit <span className="font-mono text-xs text-electric-700">aistudio.google.com/apikey</span> and sign in with a Google account.</li>
          <li>Click “Create API key” — the free tier is enough for this app.</li>
          <li>Copy the key and paste it above, then press Save Key.</li>
        </ol>
      </section>

      <section className="card p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          Privacy and honesty about AI
        </h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-navy-600">
          <li className="flex gap-2"><Eye className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" />Your documents and API key are stored only in this browser. Nothing is sent anywhere except the change snippets sent to Gemini when AI mode is on.</li>
          <li className="flex gap-2"><Bot className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" />When AI writes the explanations, results are labeled “explained by Gemini AI”. When they come from the local engine, they are labeled demo mode. ChangeLens never claims AI was used when it was not.</li>
          <li className="flex gap-2"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" />ChangeLens highlights and explains differences — it does not give legal or financial advice.</li>
        </ul>
      </section>
    </div>
  );
}
