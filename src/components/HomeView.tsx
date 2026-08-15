import type { Lang, HistoryEntry, SampleItem } from '@/types';
import { sampleItems } from '@/data';
import { tr } from '@/translations';
import { WardSelector } from '@/components/WardSelector';
import { Camera, Keyboard, Clock, MapPin, Sparkles, ArrowRight, Trash2, Leaf } from 'lucide-react';

interface HomeViewProps {
  lang: Lang;
  onUploadPhoto: () => void;
  onTypeWaste: () => void;
  onSampleClick: (sample: SampleItem) => void;
  selectedWard: string;
  onSelectWard: (id: string) => void;
  history: HistoryEntry[];
  onClearHistory: () => void;
}

export function HomeView({
  lang,
  onUploadPhoto,
  onTypeWaste,
  onSampleClick,
  selectedWard,
  onSelectWard,
  history,
  onClearHistory,
}: HomeViewProps) {
  return (
    <div className="space-y-6 pb-4">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 px-6 py-10 text-white shadow-xl">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
        <div className="absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-white/10" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Waste Assistant
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{tr('appName', lang)}</h1>
          <p className="mt-2 text-lg font-semibold text-white/90">{tr('tagline', lang)}</p>
          <p className="mt-1 text-sm text-white/70">{tr('subtitle', lang)}</p>
        </div>
      </div>

      {/* Primary actions */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          onClick={onUploadPhoto}
          className="group flex items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-left text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
            <Camera className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="font-bold">{tr('uploadPhoto', lang)}</div>
            <div className="text-xs text-white/70">Snap a photo of your waste</div>
          </div>
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </button>

        <button
          onClick={onTypeWaste}
          className="group flex items-center gap-4 rounded-2xl bg-white p-5 text-left text-slate-900 shadow-lg ring-1 ring-slate-100 transition-all hover:scale-[1.02] hover:shadow-xl"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Keyboard className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="font-bold">{tr('typeWaste', lang)}</div>
            <div className="text-xs text-slate-500">Type the item name instead</div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {/* Samples */}
      <div>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
          <Leaf className="h-4 w-4 text-emerald-600" />
          {tr('trySample', lang)}
        </h3>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {sampleItems.map((sample) => (
            <button
              key={sample.id}
              onClick={() => onSampleClick(sample)}
              className="group flex flex-col items-center gap-1.5 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition-all hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
            >
              <div className="text-3xl transition-transform group-hover:scale-110">{sample.emoji}</div>
              <div className="text-center text-[11px] font-medium leading-tight text-slate-600">
                {lang === 'np' ? sample.nameNp : sample.name}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Ward selector */}
      <WardSelector
        selectedWard={selectedWard}
        onSelect={onSelectWard}
        label={tr('selectWard', lang)}
      />

      {/* History */}
      {history.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <Clock className="h-4 w-4 text-slate-500" />
              {tr('recent', lang)}
            </h3>
            <button
              onClick={onClearHistory}
              className="flex items-center gap-1 text-xs text-slate-400 transition hover:text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
          <div className="space-y-2">
            {history.slice(0, 5).map((entry) => (
              <HistoryRow key={entry.id} entry={entry} lang={lang} />
            ))}
          </div>
        </div>
      )}

      {/* How it works */}
      <div className="rounded-2xl bg-slate-50 p-5">
        <h3 className="mb-4 text-sm font-bold text-slate-700">{tr('howItWorks', lang)}</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Step n={1} title={tr('step1', lang)} desc={tr('step1d', lang)} icon={<Camera className="h-5 w-5" />} />
          <Step n={2} title={tr('step2', lang)} desc={tr('step2d', lang)} icon={<Sparkles className="h-5 w-5" />} />
          <Step n={3} title={tr('step3', lang)} desc={tr('step3d', lang)} icon={<MapPin className="h-5 w-5" />} />
        </div>
      </div>
    </div>
  );
}

function Step({ n, title, desc, icon }: { n: number; title: string; desc: string; icon: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
        {icon}
      </div>
      <div>
        <div className="text-xs font-bold text-slate-400">STEP {n}</div>
        <div className="text-sm font-semibold text-slate-800">{title}</div>
        <div className="text-xs text-slate-500">{desc}</div>
      </div>
    </div>
  );
}

function HistoryRow({ entry, lang }: { entry: HistoryEntry; lang: Lang }) {
  const icons: Record<string, string> = {
    organic: '🍃',
    plastic: '♻️',
    paper: '📄',
    'glass-metal': '🫙',
    hazardous: '⚠️',
  };
  const colors: Record<string, string> = {
    organic: 'bg-emerald-100 text-emerald-700',
    plastic: 'bg-blue-100 text-blue-700',
    paper: 'bg-amber-100 text-amber-700',
    'glass-metal': 'bg-teal-100 text-teal-700',
    hazardous: 'bg-red-100 text-red-700',
  };

  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-50">
      <div className="text-xl">{icons[entry.categoryId]}</div>
      <div className="flex-1">
        <div className="text-sm font-semibold text-slate-800">{entry.item}</div>
        <div className="text-xs text-slate-400">
          {new Date(entry.timestamp).toLocaleString(lang === 'np' ? 'ne-NP' : 'en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
      <div className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${colors[entry.categoryId]}`}>
        {entry.categoryId.replace('-', '/')}
      </div>
    </div>
  );
}
