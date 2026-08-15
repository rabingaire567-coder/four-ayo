import type { Lang, CategoryId, ClassificationResult, Category } from '@/types';
import { categories } from '@/data';
import { getCategory } from '@/classifier';
import { tr } from '@/translations';
import { CategoryModal } from '@/components/CategoryModal';
import {
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  Calendar,
  RefreshCw,
  Check,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';

interface ResultViewProps {
  lang: Lang;
  result: ClassificationResult;
  aiInstruction?: string | null;
  usedAI?: boolean;
  onBack: () => void;
  onSeeSchedule: () => void;
  onCorrectCategory: (id: CategoryId) => void;
  onFeedback: (rating: 'up' | 'down') => void;
  hasFeedbacked: boolean;
}

export function ResultView({
  lang,
  result,
  aiInstruction,
  usedAI,
  onBack,
  onSeeSchedule,
  onCorrectCategory,
  onFeedback,
  hasFeedbacked,
}: ResultViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const category = getCategory(result.categoryId);
  const confidenceLabel =
    result.confidence >= 85 ? tr('highConfidence', lang) : tr('mediumConfidence', lang);

  const handleSelect = (id: CategoryId) => {
    onCorrectCategory(id);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-4">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-emerald-600"
      >
        <ArrowLeft className="h-4 w-4" />
        {tr('back', lang)}
      </button>

      {/* Result card */}
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${category.gradient} p-6 text-white shadow-xl`}>
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
        <div className="relative">
          <div className="mb-2 flex flex-wrap gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              {result.source === 'image' ? 'Photo identified' : result.source === 'text' ? 'Text identified' : 'Sample identified'}
            </div>
            {usedAI && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1 text-xs font-bold backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                AI Powered
              </div>
            )}
          </div>
          <h2 className="text-2xl font-extrabold">{result.item}</h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-4xl">
              {category.id === 'organic' ? '🍃' : category.id === 'plastic' ? '♻️' : category.id === 'paper' ? '📄' : category.id === 'glass-metal' ? '🫙' : '⚠️'}
            </span>
            <div>
              <div className="text-lg font-bold">{lang === 'np' ? category.nameNp : category.name}</div>
              <div className="text-sm text-white/80">
                {tr('confidence', lang)}: {result.confidence}% — {confidenceLabel}
              </div>
            </div>
          </div>
          {/* Confidence bar */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-all duration-700"
              style={{ width: `${result.confidence}%` }}
            />
          </div>
        </div>
      </div>

      {/* Disposal instruction */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
          <span className="text-lg">📋</span>
          {tr('disposalGuide', lang)}
          {usedAI && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              <Sparkles className="h-3 w-3" />
              AI
            </span>
          )}
        </h3>
        {aiInstruction ? (
          <p className="text-sm leading-relaxed text-slate-700">{aiInstruction}</p>
        ) : (
          <p className="text-sm leading-relaxed text-slate-600">
            {lang === 'np' ? category.instructionNp : category.instruction}
          </p>
        )}
        {aiInstruction && (
          <p className="mt-2 text-xs text-slate-400">
            {lang === 'np' ? category.instructionNp : category.instruction}
          </p>
        )}
      </div>

      {/* Wrong category */}
      <button
        onClick={() => setModalOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white py-3 text-sm font-semibold text-slate-600 transition hover:border-amber-300 hover:bg-amber-50/50 hover:text-amber-700"
      >
        <AlertCircle className="h-4 w-4" />
        {tr('wrongCategory', lang)}
      </button>

      {/* Actions */}
      <button
        onClick={onSeeSchedule}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 py-4 font-bold text-white shadow-lg transition-all hover:shadow-xl"
      >
        <Calendar className="h-5 w-5" />
        {tr('seeSchedule', lang)}
      </button>

      {/* Feedback */}
      <div className="rounded-2xl bg-slate-50 p-4 text-center">
        {hasFeedbacked ? (
          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-emerald-600">
            <Check className="h-4 w-4" />
            {tr('thanksFeedback', lang)}
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm font-medium text-slate-600">{tr('wasHelpful', lang)}</p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => onFeedback('up')}
                className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50 hover:text-emerald-600"
              >
                <ThumbsUp className="h-4 w-4" />
                Yes
              </button>
              <button
                onClick={() => onFeedback('down')}
                className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-100 transition hover:bg-red-50 hover:text-red-600"
              >
                <ThumbsDown className="h-4 w-4" />
                No
              </button>
            </div>
          </>
        )}
      </div>

      <CategoryModal
        open={modalOpen}
        categories={categories}
        onSelect={handleSelect}
        onClose={() => setModalOpen(false)}
        title={tr('selectCorrect', lang)}
        lang={lang}
      />
    </div>
  );
}
