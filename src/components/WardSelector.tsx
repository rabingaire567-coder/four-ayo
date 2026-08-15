import { wards } from '@/data';
import { MapPin, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface WardSelectorProps {
  selectedWard: string;
  onSelect: (wardId: string) => void;
  label: string;
}

export function WardSelector({ selectedWard, onSelect, label }: WardSelectorProps) {
  const [open, setOpen] = useState(false);
  const current = wards.find((w) => w.id === selectedWard);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50/30"
      >
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-emerald-600" />
          <div>
            <div className="text-xs font-medium text-slate-500">{label}</div>
            <div className="text-sm font-bold text-slate-900">
              {current ? current.name : '—'}
            </div>
          </div>
        </div>
        <ChevronDown
          className={`h-5 w-5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          {wards.map((w) => (
            <button
              key={w.id}
              onClick={() => {
                onSelect(w.id);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-emerald-50 ${
                w.id === selectedWard ? 'bg-emerald-50 font-bold text-emerald-700' : 'text-slate-700'
              }`}
            >
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span className="text-sm">{w.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
