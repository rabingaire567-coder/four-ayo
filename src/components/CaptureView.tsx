import { useRef, useState, useCallback } from 'react';
import type { Lang } from '@/types';
import { tr } from '@/translations';
import { ArrowLeft, Upload, Image as ImageIcon, Search, AlertCircle } from 'lucide-react';

interface CaptureViewProps {
  mode: 'photo' | 'text';
  lang: Lang;
  onBack: () => void;
  onIdentifyImage: (file: File) => void;
  onIdentifyText: (text: string) => void;
}

export function CaptureView({ mode, lang, onBack, onIdentifyImage, onIdentifyText }: CaptureViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback((f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }
    setError('');
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = () => {
    if (mode === 'photo') {
      if (!file) {
        setError('Please select an image first');
        return;
      }
      onIdentifyImage(file);
    } else {
      if (!text.trim()) {
        setError('Please type a waste item name');
        return;
      }
      onIdentifyText(text.trim());
    }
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

      <h2 className="text-2xl font-bold text-slate-900">
        {mode === 'photo' ? tr('uploadPhoto', lang) : tr('typeWaste', lang)}
      </h2>

      {mode === 'photo' ? (
        <div className="space-y-4">
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`relative cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-all ${
              dragging
                ? 'border-emerald-500 bg-emerald-50'
                : preview
                ? 'border-slate-200 bg-slate-50'
                : 'border-slate-300 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/50'
            }`}
          >
            {preview ? (
              <div className="space-y-3">
                <img src={preview} alt="Preview" className="mx-auto max-h-64 rounded-2xl object-cover shadow-md" />
                <p className="text-sm text-slate-500">Click to change photo</p>
              </div>
            ) : (
              <div className="space-y-3 py-8">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
                  <Upload className="h-7 w-7 text-emerald-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-700">{tr('dragDrop', lang)}</p>
                  <p className="text-sm text-slate-400">{tr('orClick', lang)}</p>
                </div>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!file}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 py-4 font-bold text-white shadow-lg transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ImageIcon className="h-5 w-5" />
            {tr('identify', lang)}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder={tr('textPlaceholder', lang)}
              autoFocus
              className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-slate-900 placeholder-slate-400 transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!text.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 py-4 font-bold text-white shadow-lg transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Search className="h-5 w-5" />
            {tr('identifyBtn', lang)}
          </button>

          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="mb-2 text-xs font-semibold text-slate-500">Quick suggestions:</p>
            <div className="flex flex-wrap gap-2">
              {['milk pouch', 'battery', 'banana peel', 'newspaper', 'glass jar', 'plastic bag'].map((s) => (
                <button
                  key={s}
                  onClick={() => setText(s)}
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-slate-100 transition hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
