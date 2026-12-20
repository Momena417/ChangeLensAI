import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle, ArrowLeftRight, FileText, FileUp, Loader2, Play, Sparkles, X,
} from 'lucide-react';
import { SAMPLES } from '@/lib/samples';
import { extractText, ACCEPTED_TYPES, MAX_FILE_BYTES } from '@/lib/fileExtract';
import { runComparison, type CompareOutcome } from '@/lib/comparison';
import { getGeminiKey } from '@/lib/gemini';
import { Spinner } from '@/components/ui';

interface PanelState {
  text: string;
  fileName: string | null;
  loading: boolean;
  error: string | null;
}

const emptyPanel: PanelState = { text: '', fileName: null, loading: false, error: null };

export default function ComparePage({ onResult }: { onResult: (o: CompareOutcome) => void }) {
  const navigate = useNavigate();
  const [prev, setPrev] = useState<PanelState>(emptyPanel);
  const [next, setNext] = useState<PanelState>(emptyPanel);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('');
  const prevFileRef = useRef<HTMLInputElement>(null);
  const nextFileRef = useRef<HTMLInputElement>(null);

  const aiConfigured = Boolean(getGeminiKey());

  const setPanel = (side: 'prev' | 'next', patch: Partial<PanelState>) =>
    (side === 'prev' ? setPrev((p) => ({ ...p, ...patch })) : setNext((p) => ({ ...p, ...patch })));

  async function handleFile(side: 'prev' | 'next', file: File | undefined) {
    if (!file) return;
    setError(null);
    setPanel(side, { loading: true, error: null });
    try {
      if (file.size > MAX_FILE_BYTES) throw new Error('File is larger than 5 MB. Please paste the text instead.');
      const { text, name } = await extractText(file);
      if (!text.trim()) throw new Error('No readable text found in this file.');
      setPanel(side, { text, fileName: name, loading: false, error: null });
    } catch (e) {
      setPanel(side, { loading: false, error: e instanceof Error ? e.message : 'Could not read that file.' });
    }
  }

  function swap() {
    setPrev(next);
    setNext(prev);
  }

  function loadSample(id: string) {
    const s = SAMPLES.find((x) => x.id === id);
    if (!s) return;
    setPrev({ text: s.prev, fileName: s.prevName, loading: false, error: null });
    setNext({ text: s.next, fileName: s.newName, loading: false, error: null });
    setError(null);
  }

  function clearPanel(side: 'prev' | 'next') {
    setPanel(side, { ...emptyPanel });
    if (side === 'prev' && prevFileRef.current) prevFileRef.current.value = '';
    if (side === 'next' && nextFileRef.current) nextFileRef.current.value = '';
  }

  function validate(): string | null {
    if (!prev.text.trim() || !next.text.trim()) return 'Both the Previous Version and New Version need some text before comparing.';
    if (prev.text.trim() === next.text.trim()) return 'The two versions are identical — there is nothing to compare.';
    if (prev.text.trim().length < 10 || next.text.trim().length < 10) return 'Please paste a bit more text in each panel (at least a full sentence).';
    return null;
  }

  async function compare() {
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError(null);
    setRunning(true);
    try {
      setPhase('Reading both documents…');
      await new Promise((r) => setTimeout(r, 350));
      setPhase(aiConfigured ? 'Detecting changes, then asking AI to explain…' : 'Detecting changes and analyzing impact…');
      const outcome = await runComparison(
        prev.fileName ?? 'Previous version',
        next.fileName ?? 'New version',
        prev.text,
        next.text,
        (p) => {
          if (p === 'diffing') setPhase('Detecting changes and analyzing impact…');
          if (p === 'ai') setPhase('AI is writing the impact explanations…');
        },
      );
      onResult(outcome);
      navigate('/results');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong while comparing. Please try again.');
    } finally {
      setRunning(false);
      setPhase('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Document Comparison</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-navy-500">
          Paste or upload two versions of any document. ChangeLens finds every difference, explains what it means for you,
          and tells you what to do next.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 animate-fade-up" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 animate-fade-up">
        <span className="text-xs font-semibold uppercase tracking-wide text-navy-400">Try a sample:</span>
        {SAMPLES.map((s) => (
          <button
            key={s.id}
            onClick={() => loadSample(s.id)}
            disabled={running}
            className="rounded-full border border-navy-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-700 shadow-sm transition-all hover:border-electric-300 hover:bg-electric-50 hover:text-electric-800 disabled:opacity-50"
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="relative grid gap-5 lg:grid-cols-2">
        <Panel side="prev" state={prev} fileRef={prevFileRef} onFile={handleFile} onClear={() => clearPanel('prev')} onText={(t) => setPanel('prev', { text: t })} disabled={running} />
        <Panel side="next" state={next} fileRef={nextFileRef} onFile={handleFile} onClear={() => clearPanel('next')} onText={(t) => setPanel('next', { text: t })} disabled={running} />
        <button
          onClick={swap}
          disabled={running}
          title="Swap versions"
          className="absolute left-1/2 top-1/2 z-10 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-navy-200 bg-white text-navy-500 shadow-lift transition-all hover:border-electric-400 hover:text-electric-600 lg:flex"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-3 pb-4">
        <button onClick={compare} disabled={running} className="btn-primary min-w-52 !py-3.5 text-base">
          {running ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              {phase || 'Comparing…'}
            </>
          ) : (
            <>
              <Play className="h-5 w-5" />
              Compare Now
            </>
          )}
        </button>
        <p className="flex items-center gap-1.5 text-xs text-navy-400">
          <Sparkles className="h-3.5 w-3.5 text-violet2-500" />
          {aiConfigured
            ? 'Gemini AI is enabled — explanations will be generated by AI.'
            : 'Demo mode: analysis runs locally in your browser. Add a Gemini API key in AI Setup for AI-written explanations.'}
        </p>
      </div>
    </div>
  );
}

function Panel({
  side,
  state,
  fileRef,
  onFile,
  onClear,
  onText,
  disabled,
}: {
  side: 'prev' | 'next';
  state: PanelState;
  fileRef: React.RefObject<HTMLInputElement>;
  onFile: (side: 'prev' | 'next', file: File | undefined) => void;
  onClear: () => void;
  onText: (t: string) => void;
  disabled: boolean;
}) {
  const isPrev = side === 'prev';
  const title = isPrev ? 'Previous Version' : 'New Version';
  return (
    <section className="card flex flex-col p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${isPrev ? 'bg-rose-400' : 'bg-emerald-400'}`} />
          <h2 className="font-display text-sm font-bold text-navy-900">{title}</h2>
          {state.fileName && (
            <span className="flex max-w-44 items-center gap-1 truncate rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-navy-600">
              <FileText className="h-3 w-3 shrink-0" />
              {state.fileName}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-navy-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-600 transition-colors hover:border-electric-300 hover:text-electric-700">
            {state.loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileUp className="h-3.5 w-3.5" />}
            Upload
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPTED_TYPES}
              className="hidden"
              disabled={disabled}
              onChange={(e) => {
                onFile(side, e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
          {(state.text || state.fileName) && (
            <button onClick={onClear} disabled={disabled} className="rounded-lg p-1.5 text-navy-400 transition-colors hover:bg-slate-100 hover:text-navy-700" title="Clear">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {state.error && (
        <p className="mb-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">{state.error}</p>
      )}

      <textarea
        value={state.text}
        onChange={(e) => onText(e.target.value)}
        disabled={disabled}
        placeholder={
          isPrev
            ? 'Paste the older version of the document here, or click Upload to read a .txt or text-based PDF…'
            : 'Paste the newer version of the document here, or click Upload to read a .txt or text-based PDF…'
        }
        className="min-h-64 flex-1 resize-y rounded-xl border border-navy-200 bg-slate-50/60 p-4 font-mono text-[13px] leading-relaxed text-navy-800 placeholder:text-navy-300 focus:border-electric-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-100 disabled:opacity-60"
        spellCheck={false}
      />
      <div className="mt-2 flex justify-between text-[11px] text-navy-400">
        <span>{state.text.trim() ? `${state.text.trim().split(/\s+/).length} words` : 'Empty'}</span>
        <span>.txt, .md, .csv, .html, .json or text-based PDF up to 5 MB</span>
      </div>
    </section>
  );
}
