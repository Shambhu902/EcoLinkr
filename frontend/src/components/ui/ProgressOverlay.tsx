import React from 'react';
import { LogoIcon } from './Logo';

/** Full-screen "please wait" overlay with the logo and an indeterminate progress bar. */
export function ProgressOverlay({ show, label }: { show: boolean; label: string }) {
  if (!show) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-5 bg-[#F7F5F0]/90 backdrop-blur-sm"
    >
      <LogoIcon className="h-14 animate-pulse" />
      <div className="w-56 h-1.5 overflow-hidden bg-[#E8E5DD]" role="progressbar" aria-label={label}>
        <div className="h-full w-1/3 bg-[#2E7D32] indeterminate-bar" />
      </div>
      <p className="text-xs font-mono uppercase tracking-wider text-[#4B5563]">{label}</p>
    </div>
  );
}
