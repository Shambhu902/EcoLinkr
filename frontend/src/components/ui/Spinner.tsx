import React from 'react';
import { Loader2 } from 'lucide-react';
import { PageSkeleton } from './Skeleton';

export function Spinner({ className = 'w-4 h-4' }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="w-full space-y-6">
      <div className="h-1 w-full overflow-hidden bg-[#E8E5DD]" role="progressbar" aria-label={label}>
        <div className="h-full w-1/3 bg-[#2E7D32] indeterminate-bar" />
      </div>
      <PageSkeleton label={label} />
    </div>
  );
}
