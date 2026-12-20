import { useCallback, useEffect, useState } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import ComparePage from '@/pages/ComparePage';
import DashboardPage from '@/pages/DashboardPage';
import HistoryDetailPage from '@/pages/HistoryDetailPage';
import HistoryPage from '@/pages/HistoryPage';
import ResultsPage from '@/pages/ResultsPage';
import SettingsPage from '@/pages/SettingsPage';
import { loadHistory, runComparison, type CompareOutcome, type HistoryEntry } from '@/lib/comparison';
import { Spinner } from '@/components/ui';

export default function App() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [result, setResult] = useState<CompareOutcome | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    setHistory(loadHistory());
    setLoaded(true);
  }, []);

  const refreshHistory = useCallback(() => setHistory(loadHistory()), []);

  const handleResult = useCallback(
    (outcome: CompareOutcome) => {
      setResult(outcome);
      setHistory(loadHistory());
    },
    [],
  );

  const runDemo = useCallback(async () => {
    setDemoLoading(true);
    try {
      const { SAMPLES } = await import('@/lib/samples');
      const demo = SAMPLES.find((s) => s.id === 'electricity') ?? SAMPLES[0];
      const outcome = await runComparison(demo.prevName, demo.newName, demo.prev, demo.next);
      handleResult(outcome);
      window.location.hash = '#/results';
    } catch (e) {
      console.error('Demo failed', e);
    } finally {
      setDemoLoading(false);
    }
  }, [handleResult]);

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spinner className="h-8 w-8 text-electric-600" />
      </div>
    );
  }

  return (
    <HashRouter>
      {demoLoading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-navy-900/60 backdrop-blur-sm">
          <Spinner className="h-10 w-10 text-white" />
          <p className="text-sm font-semibold text-white">Running the demo comparison…</p>
        </div>
      )}
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage history={history} onDemo={runDemo} />} />
          <Route path="/compare" element={<ComparePage onResult={handleResult} />} />
          <Route path="/results" element={<ResultsPage data={result} />} />
          <Route path="/history" element={<HistoryPage history={history} onChanged={refreshHistory} />} />
          <Route path="/history/:id" element={<HistoryDetailPage history={history} onDeleted={refreshHistory} />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<DashboardPage history={history} onDemo={runDemo} />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
