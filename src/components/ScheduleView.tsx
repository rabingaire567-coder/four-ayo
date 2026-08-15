import type { Lang, CategoryId } from '@/types';
import { wards } from '@/data';
import { tr } from '@/translations';
import { WardSelector } from '@/components/WardSelector';
import { ArrowLeft, Calendar, Clock, MapPin, Navigation, Trash2, Recycle, AlertTriangle } from 'lucide-react';

interface ScheduleViewProps {
  lang: Lang;
  selectedWard: string;
  onSelectWard: (id: string) => void;
  onBack: () => void;
  categoryId: CategoryId;
}

export function ScheduleView({ lang, selectedWard, onSelectWard, onBack, categoryId }: ScheduleViewProps) {
  const ward = wards.find((w) => w.id === selectedWard) || wards[0];

  const scheduleCards = [
    {
      icon: <Trash2 className="h-5 w-5" />,
      label: tr('organicColl', lang),
      value: ward.organic,
      color: 'from-emerald-500 to-teal-600',
      bg: 'bg-emerald-50',
      ring: 'ring-emerald-100',
    },
    {
      icon: <Recycle className="h-5 w-5" />,
      label: tr('recyclablesColl', lang),
      value: ward.recyclables,
      color: 'from-blue-500 to-cyan-600',
      bg: 'bg-blue-50',
      ring: 'ring-blue-100',
    },
    {
      icon: <AlertTriangle className="h-5 w-5" />,
      label: tr('hazardousDropoff', lang),
      value: ward.dropoff,
      color: 'from-red-500 to-rose-600',
      bg: 'bg-red-50',
      ring: 'ring-red-100',
    },
  ];

  const nextDay = computeNextCollection(ward.organic);

  return (
    <div className="space-y-5 pb-4">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-emerald-600"
      >
        <ArrowLeft className="h-4 w-4" />
        {tr('backToResult', lang)}
      </button>

      <div>
        <h2 className="text-2xl font-bold text-slate-900">{tr('seeSchedule', lang)}</h2>
        <p className="text-sm text-slate-500">{ward.name}</p>
      </div>

      {/* Next collection highlight */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white shadow-xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
          <Clock className="h-4 w-4" />
          Next collection
        </div>
        <div className="mt-2 text-2xl font-extrabold">{nextDay}</div>
        <div className="mt-1 text-sm text-white/70">Set a reminder so you don't miss it</div>
      </div>

      {/* Ward selector */}
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-600">{tr('changeWard', lang)}</p>
        <WardSelector selectedWard={selectedWard} onSelect={onSelectWard} label={tr('selectWard', lang)} />
      </div>

      {/* Schedule cards */}
      <div className="space-y-3">
        {scheduleCards.map((card, i) => (
          <div key={i} className={`rounded-2xl ${card.bg} p-4 ring-1 ${card.ring}`}>
            <div className="flex items-start gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${card.color} text-white`}>
                {card.icon}
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold uppercase tracking-wide text-slate-500">{card.label}</div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900">{card.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Map placeholder */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative h-40 bg-gradient-to-br from-slate-100 to-slate-200">
          {/* Faux map grid */}
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: 'linear-gradient(rgba(0,0,0,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.08) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }} />
          <div className="absolute left-1/4 top-1/3 h-1 w-16 rotate-12 rounded bg-slate-300" />
          <div className="absolute right-1/4 bottom-1/4 h-1 w-24 -rotate-6 rounded bg-slate-300" />
          <div className="absolute left-1/2 top-1/2 h-1.5 w-32 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded bg-blue-200" />
          {/* Pin */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
            <div className="relative flex flex-col items-center">
              <div className="absolute -bottom-1 h-3 w-3 animate-ping rounded-full bg-red-500/40" />
              <MapPin className="h-8 w-8 fill-red-500 text-white drop-shadow-lg" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between bg-white p-3">
          <div>
            <div className="text-xs font-bold uppercase text-slate-500">{tr('nearestDropoff', lang)}</div>
            <div className="text-sm font-semibold text-slate-900">{ward.dropoffName}</div>
            <div className="text-xs text-slate-500">{ward.dropoff}</div>
          </div>
          <button className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 transition hover:bg-emerald-200">
            <Navigation className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function computeNextCollection(organicSchedule: string): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const mentioned = days.filter((d) => organicSchedule.includes(d));
  if (mentioned.length === 0) return 'See schedule below';
  const today = new Date().getDay();
  let minDist = 7;
  let nextDay = mentioned[0];
  for (const day of mentioned) {
    const dist = (days.indexOf(day) - today + 7) % 7;
    if (dist < minDist) {
      minDist = dist;
      nextDay = day;
    }
  }
  if (minDist === 0) return 'Today';
  if (minDist === 1) return 'Tomorrow';
  return `${nextDay} (${minDist} days away)`;
}
