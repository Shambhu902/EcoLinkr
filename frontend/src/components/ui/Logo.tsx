import React from 'react';

/** EcoLinkr brand icon (public/icon.svg, 64x56). Size by height; width follows the aspect ratio. */
export function LogoIcon({ className = 'h-9' }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/icon.svg" alt="EcoLinkr" className={`w-auto shrink-0 select-none ${className}`} draggable={false} />
  );
}
