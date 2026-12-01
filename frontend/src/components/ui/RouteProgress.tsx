'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { loadingBus } from '@/lib/loadingBus';

/** Thin top progress bar shown while navigating between pages or while API requests are in flight. */
export function RouteProgress() {
  const pathname = usePathname();
  const pending = useSyncExternalStore(loadingBus.subscribe, loadingBus.getSnapshot, loadingBus.getServerSnapshot);
  const [navigating, setNavigating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = navigating || pending > 0;

  const stopTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  // Route changed -> navigation finished
  useEffect(() => {
    setNavigating(false);
  }, [pathname]);

  // Internal link clicked -> navigation started
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      setNavigating(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Drive the bar from `active`
  useEffect(() => {
    if (active) {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      stopTimer();
      setVisible(true);
      setProgress((p) => (p > 0 && p < 100 ? p : 8));
      // Trickle towards 90% and wait for work to finish
      timer.current = setInterval(() => {
        setProgress((p) => (p < 90 ? p + (90 - p) * 0.12 : p));
      }, 200);
    } else {
      stopTimer();
      setProgress(100);
      hideTimer.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 250);
    }
    return stopTimer;
  }, [active]);

  useEffect(() => () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  if (!visible) return null;
  return (
    <div
      role="progressbar"
      aria-label="Loading"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="fixed top-0 left-0 right-0 z-[100] h-[3px] pointer-events-none"
    >
      <div
        className="h-full bg-[#2E7D32] shadow-[0_0_8px_rgba(46,125,50,0.6)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
