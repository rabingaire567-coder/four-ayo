import type { Category, CategoryId } from '@/types';
import { X } from 'lucide-react';

interface CategoryModalProps {
  open: boolean;
  categories: Category[];
  onSelect: (id: CategoryId) => void;
  onClose: () => void;
  title: string;
  lang: 'en' | 'np';
}

export function CategoryModal({ open, categories, onSelect, onClose, title }: CategoryModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg animate-slide-up rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className={`group flex items-center gap-4 rounded-2xl border-2 border-slate-100 bg-gradient-to-r ${cat.gradient} p-0 text-left transition-all hover:scale-[1.02] hover:shadow-lg`}
            >
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-l-2xl bg-white/20">
                <span className="text-2xl">{cat.id === 'organic' ? '🍃' : cat.id === 'plastic' ? '♻️' : cat.id === 'paper' ? '📄' : cat.id === 'glass-metal' ? '🫙' : '⚠️'}</span>
              </div>
              <div className="flex-1 py-3 pr-4 text-white">
                <div className="font-bold">{cat.name}</div>
                <div className="text-xs text-white/80">{cat.instruction.slice(0, 45)}...</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
