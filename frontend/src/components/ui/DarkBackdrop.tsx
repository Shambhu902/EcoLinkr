import React from 'react';

/** Fixed decorative dark layer behind all page content. */
export function DarkBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 -left-40 w-[560px] h-[560px] rounded-full bg-[#0F1F14] opacity-[0.12] blur-3xl" />
      <div className="absolute top-1/3 -right-48 w-[620px] h-[620px] rounded-full bg-[#111827] opacity-[0.10] blur-3xl" />
      <div className="absolute -bottom-48 left-1/4 w-[600px] h-[600px] rounded-full bg-[#0B1A10] opacity-[0.10] blur-3xl" />
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: 'radial-gradient(#111827 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
    </div>
  );
}
