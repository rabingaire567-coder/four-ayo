import { useState, useCallback } from 'react';
import type {
  View,
  Lang,
  ClassificationResult,
  CategoryId,
  HistoryEntry,
  FeedbackEntry,
  SampleItem,
} from './types';
import { classifyByText, classifyByImage, classifyBySample, classifyWithAI } from './classifier';
import { useLocalStorage } from './useLocalStorage';
import { tr } from './translations';
import { HomeView } from '@/components/HomeView';
import { CaptureView } from '@/components/CaptureView';
import { ProcessingView } from '@/components/ProcessingView';
import { ResultView } from '@/components/ResultView';
import { ScheduleView } from '@/components/ScheduleView';
import { Toast } from '@/components/Toast';
import { Languages, Recycle } from 'lucide-react';

function App() {
  const [view, setView] = useState<View>('home');
  const [lang, setLang] = useLocalStorage<Lang>('4ayo-lang', 'en');
  const [selectedWard, setSelectedWard] = useLocalStorage<string>('4ayo-ward', 'ward1');
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('4ayo-history', []);
  const [feedback, setFeedback] = useLocalStorage<FeedbackEntry[]>('4ayo-feedback', []);

  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [aiInstruction, setAiInstruction] = useState<string | null>(null);
  const [usedAI, setUsedAIState] = useState(false);
  const [captureMode, setCaptureMode] = useState<'photo' | 'text'>('photo');
  const [hasFeedbacked, setHasFeedbacked] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastShow, setToastShow] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastShow(true);
  }, []);

  const addToHistory = useCallback(
    (r: ClassificationResult) => {
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        item: r.item,
        categoryId: r.categoryId,
        confidence: r.confidence,
        timestamp: Date.now(),
        source: r.source,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 20));
    },
    [setHistory],
  );

  const runClassification = useCallback(
    (r: ClassificationResult, instruction?: string, ai?: boolean) => {
      setResult(r);
      setAiInstruction(instruction ?? null);
      setUsedAIState(ai ?? false);
      setHasFeedbacked(false);
      addToHistory(r);
      setView('result');
    },
    [addToHistory],
  );

  const handleIdentifyImage = useCallback(
    async (file: File) => {
      setView('processing');
      const { result: r, aiInstruction: instr, usedAI: ai } = await classifyWithAI(file.name, true);
      runClassification(r, instr ?? undefined, ai);
    },
    [runClassification],
  );

  const handleIdentifyText = useCallback(
    async (text: string) => {
      setView('processing');
      const { result: r, aiInstruction: instr, usedAI: ai } = await classifyWithAI(text, false);
      runClassification(r, instr ?? undefined, ai);
    },
    [runClassification],
  );

  const handleSampleClick = useCallback(
    (sample: SampleItem) => {
      const r = classifyBySample(sample.id);
      runClassification(r);
    },
    [runClassification],
  );

  const handleCorrectCategory = useCallback(
    (id: CategoryId) => {
      if (!result) return;
      const corrected: ClassificationResult = { ...result, categoryId: id, confidence: 100 };
      setResult(corrected);
      setAiInstruction(null);
      showToast('Category updated');
    },
    [result, showToast],
  );

  const handleFeedback = useCallback(
    (rating: 'up' | 'down') => {
      if (!result) return;
      setHasFeedbacked(true);
      const entry: FeedbackEntry = {
        item: result.item,
        category: result.categoryId,
        rating,
        timestamp: Date.now(),
      };
      setFeedback((prev) => [...prev, entry]);
      showToast(tr('thanksFeedback', lang));
    },
    [result, setFeedback, showToast, lang],
  );

  const toggleLang = () => setLang(lang === 'en' ? 'np' : 'en');

  const renderView = () => {
    switch (view) {
      case 'home':
        return (
          <HomeView
            lang={lang}
            onUploadPhoto={() => {
              setCaptureMode('photo');
              setView('capture-photo');
            }}
            onTypeWaste={() => {
              setCaptureMode('text');
              setView('capture-text');
            }}
            onSampleClick={handleSampleClick}
            selectedWard={selectedWard}
            onSelectWard={setSelectedWard}
            history={history}
            onClearHistory={() => setHistory([])}
          />
        );
      case 'capture-photo':
      case 'capture-text':
        return (
          <CaptureView
            mode={captureMode}
            lang={lang}
            onBack={() => setView('home')}
            onIdentifyImage={handleIdentifyImage}
            onIdentifyText={handleIdentifyText}
          />
        );
      case 'processing':
        return <ProcessingView lang={lang} />;
      case 'result':
        return result ? (
          <ResultView
            lang={lang}
            result={result}
            aiInstruction={aiInstruction}
            usedAI={usedAI}
            onBack={() => setView('home')}
            onSeeSchedule={() => setView('schedule')}
            onCorrectCategory={handleCorrectCategory}
            onFeedback={handleFeedback}
            hasFeedbacked={hasFeedbacked}
          />
        ) : null;
      case 'schedule':
        return result ? (
          <ScheduleView
            lang={lang}
            selectedWard={selectedWard}
            onSelectWard={setSelectedWard}
            onBack={() => setView('result')}
            categoryId={result.categoryId}
          />
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <button
            onClick={() => setView('home')}
            className="flex items-center gap-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
              <Recycle className="h-5 w-5" />
            </div>
            <div className="text-left">
              <div className="text-lg font-extrabold leading-none text-slate-900">4 AYO</div>
              <div className="text-[10px] text-slate-400">Sajilo Fohor</div>
            </div>
          </button>

          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-emerald-100 hover:text-emerald-700"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === 'en' ? 'नेपाली' : 'EN'}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-2xl px-4 py-5">
        <div key={view} className="animate-fade-in">
          {renderView()}
        </div>
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-2xl px-4 py-6 text-center">
        <p className="text-xs text-slate-400">
          4 AYO — Demo prototype for waste segregation in Nepal
        </p>
        <p className="mt-1 text-xs text-slate-300">All data stored locally on your device</p>
      </footer>

      <Toast message={toastMsg} show={toastShow} onHide={() => setToastShow(false)} />
    </div>
  );
}

export default App;
