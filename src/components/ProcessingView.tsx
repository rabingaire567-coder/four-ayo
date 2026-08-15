import type { Lang } from '@/types';
import { tr } from '@/translations';
import { Loader2 } from 'lucide-react';

interface ProcessingViewProps {
  lang: Lang;
}

export function ProcessingView({ lang }: ProcessingViewProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-20" />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 shadow-xl">
          <Loader2 className="h-10 w-10 animate-spin text-white" />
        </div>
      </div>
      <h2 className="mt-8 text-xl font-bold text-slate-900">{tr('identifying', lang)}</h2>
      <p className="mt-1 text-sm text-slate-500">{tr('processingSub', lang)}</p>
      <div className="mt-6 flex gap-1.5">
        <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-teal-400 [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400" />
      </div>
    </div>
  );
}
