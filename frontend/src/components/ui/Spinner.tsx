import React from 'react';
import { Loader2 } from 'lucide-react';

export function Spinner({ className = 'w-4 h-4' }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-3 text-[#4B5563]" role="status" aria-live="polite">
      <Spinner className="w-7 h-7 text-[#2E7D32]" />
      <span className="text-xs font-mono uppercase tracking-wider">{label}</span>
    </div>
  );
}
