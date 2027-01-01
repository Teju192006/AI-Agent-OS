import React, { useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const AICore: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 16, y: ny * 12 });
  };

  return (
    <div
      className="ai-core-wrap"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      style={{ pointerEvents: 'auto' }}
      aria-hidden="true"
    >
      <div className="ai-core-platform" />
      <div className="ai-core-ring" />
      <span className="core-particle" style={{ top: '12%', left: '16%', animationDelay: '0s' }} />
      <span className="core-particle" style={{ top: '20%', right: '14%', animationDelay: '1.2s' }} />
      <span className="core-particle" style={{ bottom: '28%', left: '10%', animationDelay: '2.1s' }} />
      <span className="core-particle" style={{ bottom: '22%', right: '16%', animationDelay: '0.7s' }} />
      <div
        className="ai-core-orb"
        style={{
          transform: reducedMotion ? undefined : `translate3d(${tilt.x}px, ${tilt.y}px, 0)`,
        }}
      >
        <svg className="core-star" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 4C34 22 42 30 60 32C42 34 34 42 32 60C30 42 22 34 4 32C22 30 30 22 32 4Z"
            fill="url(#core-star-grad)"
          />
          <defs>
            <linearGradient id="core-star-grad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.55" stopColor="#D7F4FF" />
              <stop offset="1" stopColor="#A99AFF" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};
