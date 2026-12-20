'use client';

import { useEffect, useState } from 'react';

export type HandLayerProps = {
  /** Public asset URL; defaults to the project's own footage in /public. */
  videoSrc?: string;
  /** Optional still frame shown instead of a movie for reduced-motion users. */
  poster?: string;
  /** Extra classes for positioning/stacking in the consuming layout. */
  className?: string;
};

/**
 * Fixed full-document film layer for the Só Depois visual. Mount it once near
 * the app root if the page uses this layer separately. It never seeks or
 * scroll-scrubs; reduced-motion users are not sent a video request.
 */
export function HandLayer({
  videoSrc = '/fundo.mp4',
  poster,
  className = '',
}: HandLayerProps) {
  const [motionAllowed, setMotionAllowed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setMotionAllowed(!preference.matches);
    syncPreference();
    preference.addEventListener?.('change', syncPreference);
    return () => preference.removeEventListener?.('change', syncPreference);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#080808] ${className}`}
      style={poster && !motionAllowed ? {
        backgroundImage: `url("${poster}")`,
        backgroundPosition: 'center',
        backgroundSize: 'cover',
      } : undefined}
    >
      {motionAllowed && (
        <video
          className="absolute inset-0 h-full w-full object-cover opacity-50"
          src={videoSrc}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          tabIndex={-1}
        />
      )}
      <div className="absolute inset-0 bg-black/55" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/75" />
    </div>
  );
}

export default HandLayer;
