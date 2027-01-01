import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useAppStore } from '../../stores/useAppStore';

interface AICoreEnergyBallProps {
  size?: number;
  className?: string;
}

/**
 * AICoreEnergyBall — replacement hero orb for the Agent OS Home dashboard.
 *
 * Renders the supplied electric-blue plasma energy ball image with:
 * - Circular transparency mask (JPEG assets have no alpha channel — masked to a circle)
 * - Toggle between energy ball and dot matrix visual modes
 * - Subtle blue ambient glow behind the orb
 * - Gentle pulsing illumination
 * - Smooth, lag-free floating animation (transform-only, GPU-composited)
 * - Slight cursor-responsive parallax (respects reduced-motion)
 * - Smooth CSS entrance animation
 *
 * Strictly a presentational replacement — no layout, text, or behavior changes
 * to the surrounding Home card.
 */
export const AICoreEnergyBall: React.FC<AICoreEnergyBallProps> = ({
  size = 184,
  className,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useReducedMotion();
  const powerMode = useAppStore((s) => s.powerMode);
  const [entered, setEntered] = useState(false);
  const [mode, setMode] = useState<'energy' | 'dots'>('energy');

  // Smooth entrance once mounted
  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Toggle between energy ball and dot matrix every ~5 seconds for a lively effect
  useEffect(() => {
    if (reducedMotion) return;
    const t = setInterval(() => setMode((m) => (m === 'energy' ? 'dots' : 'energy')), 5000);
    return () => clearInterval(t);
  }, [reducedMotion]);

  // Cursor-responsive parallax on the image (light translate, transform-only)
  useEffect(() => {
    if (reducedMotion) return;
    const img = imgRef.current;
    if (!img) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const onMove = (e: MouseEvent) => {
      const rect = img.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetX = ((e.clientX - cx) / rect.width) * 12; // max ±12px
      targetY = ((e.clientY - cy) / rect.height) * 12;
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave, { passive: true });

    const loop = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      if (img) {
        img.style.transform = `translate(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px)`;
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
      if (img) img.style.transform = 'translate(0, 0)';
    };
  }, [reducedMotion]);

  const floatDuration = powerMode === 'power-saver' ? 6 : 3.6;
  const pulseDuration = powerMode === 'power-saver' ? 4 : 2.2;

  const imgSrc = mode === 'energy' ? '/ai-energy-ball.jpg' : '/ai-dot-matrix.jpg';
  const imgAlt = mode === 'energy' ? 'AI energy core' : 'AI dot matrix core';

  return (
    <div
      className={`ai-energy-ball ${className ?? ''}`}
      style={{
        width: size,
        height: size,
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
      }}
      aria-label="AI energy core"
    >
      {/* Ambient blue glow behind the orb */}
      <div
        className="ai-energy-glow"
        style={{
          animationDuration: `${pulseDuration}s`,
          display: reducedMotion ? 'none' : 'block',
        }}
      />

      {/* Floating wrapper — subtle up/down drift (transform-only, GPU-composited) */}
      <div
        className="ai-energy-wrap"
        style={{
          animation: reducedMotion
            ? 'none'
            : `energyFloat ${floatDuration}s ease-in-out infinite`,
          animationDelay: '0.2s',
          width: '100%',
          height: '100%',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <img
          ref={imgRef}
          src={imgSrc}
          alt={imgAlt}
          className={`ai-energy-img ${entered ? 'entered' : ''} ${mode}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            opacity: entered ? 1 : 0,
            transition: entered ? 'opacity 0.7s ease-out, transform 0.15s ease-out' : 'opacity 0ms',
            filter: 'drop-shadow(0 0 18px rgba(36, 107, 253, 0.55))',
            pointerEvents: 'none',
            // Circular transparency mask — makes the JPEG appear as a transparent orb
            clipPath: 'circle(50% at 50% 50%)',
            WebkitClipPath: 'circle(50% at 50% 50%)',
            borderRadius: '50%',
          }}
          decoding="async"
          loading="eager"
        />
      </div>
    </div>
  );
};
