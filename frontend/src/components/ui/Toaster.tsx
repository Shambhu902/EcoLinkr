'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { subscribe, dismiss, ToastItem, ToastType } from '@/lib/toast';

const STYLES: Record<ToastType, { bar: string; icon: React.ReactNode }> = {
  success: { bar: 'bg-[#2E7D32]', icon: <CheckCircle2 className="w-5 h-5 text-[#66BB6A]" /> },
  error: { bar: 'bg-red-500', icon: <XCircle className="w-5 h-5 text-red-400" /> },
  warning: { bar: 'bg-amber-500', icon: <AlertTriangle className="w-5 h-5 text-amber-400" /> },
  info: { bar: 'bg-sky-500', icon: <Info className="w-5 h-5 text-sky-400" /> },
};

function ToastCard({ t }: { t: ToastItem }) {
  useEffect(() => {
    const timer = setTimeout(() => dismiss(t.id), t.duration);
    return () => clearTimeout(timer);
  }, [t.id, t.duration]);

  const s = STYLES[t.type];
  return (
    <div
      role={t.type === 'error' ? 'alert' : 'status'}
      className="toast-enter pointer-events-auto flex items-stretch bg-[#111827] text-[#F3F4F6] shadow-2xl shadow-black/30 w-full sm:w-[360px] overflow-hidden"
    >
      <div className={`w-1 shrink-0 ${s.bar}`} />
      <div className="flex items-start gap-3 px-3 py-3 flex-1 min-w-0">
        <span className="shrink-0 mt-0.5">{s.icon}</span>
        <p className="text-sm leading-snug break-words flex-1">{t.message}</p>
        <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification" className="shrink-0 text-gray-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => subscribe(setItems), []);
  return (
    <div className="fixed z-[100] top-4 right-4 left-4 sm:left-auto flex flex-col gap-2 items-end pointer-events-none">
      {items.map((t) => (
        <ToastCard key={t.id} t={t} />
      ))}
    </div>
  );
}
