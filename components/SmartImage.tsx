'use client';

import React, { useState } from 'react';
import { Footprints } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackText?: string;
}

export function SmartImage({ src, alt, className = '', fallbackText }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0] select-none ${className}`}
      >
        {fallbackText ? (
          <span className="text-xs font-semibold">{fallbackText}</span>
        ) : (
          <Footprints className="w-4 h-4" aria-hidden="true" />
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
