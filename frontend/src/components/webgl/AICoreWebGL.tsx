import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useAppStore } from '../../stores/useAppStore';

interface AICoreWebGLProps {
  size?: number;
  compact?: boolean;
}

function canUseWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

/**
 * Premium Three.js 3D Glass AI Companion Orb (hero enhancement).
 * - Premium glass material with realistic lighting and reflections
 * - Subtle depth and spatial movement
 * - Cursor-responsive interaction
 * - Soft ambient illumination
 * - Natural animation with smooth easing
 * - Optimized GPU rendering (power-saver, reduced-motion, pause-on-hidden, CSS fallback)
 */
export const AICoreWebGL: React.FC<AICoreWebGLProps> = ({ size = 184, compact = false }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const powerMode = useAppStore((s) => s.powerMode);
  const [fallback, setFallback] = useState<boolean>(() =>
    typeof window !== 'undefined' ? !canUseWebGL() : true,
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host || fallback) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: powerMode === 'power-saver' ? 'low-power' : 'default',
      });
    } catch {
      setFallback(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, powerMode === 'power-saver' ? 1.25 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ReinhardToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0.1, 4.4);

    // Soft ambient illumination
    scene.add(new THREE.AmbientLight(0xe8efff, 0.6));

    // Key light (blue accent)
    const keyLight = new THREE.PointLight(0x246bfd, 22, 24);
    keyLight.position.set(2.8, 2.4, 3.2);
    scene.add(keyLight);

    // Rim light (lavender accent) for depth
    const rimLight = new THREE.PointLight(0xa99aff, 16, 20);
    rimLight.position.set(-2.6, -1.5, 2.5);
    scene.add(rimLight);

    // Soft fill light
    const fillLight = new THREE.PointLight(0x75ddf5, 10, 22);
    fillLight.position.set(0, 3.5, 1.8);
    scene.add(fillLight);

    const group = new THREE.Group();
    scene.add(group);

    // Outer translucent glass sphere (premium glassmorphic material)
    const outerGeo = new THREE.SphereGeometry(1.06, 64, 64);
    const outerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#70a6ff'),
      roughness: 0.1,
      metalness: 0.06,
      transmission: 0.78,
      thickness: 0.95,
      transparent: true,
      opacity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.0,
    });
    const outerOrb = new THREE.Mesh(outerGeo, outerMat);
    group.add(outerOrb);

    // Inner blue-violet energy core
    const innerGeo = new THREE.IcosahedronGeometry(0.54, 5);
    const innerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#246bfd'),
      emissive: new THREE.Color('#6a45ff'),
      emissiveIntensity: 0.8,
      roughness: 0.2,
      metalness: 0.3,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    group.add(innerCore);

    // Subtle precision orbital rings
    const ringGeo = new THREE.TorusGeometry(1.32, 0.018, 24, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#a99aff'),
      transparent: true,
      opacity: 0.55,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.42;
    ring.rotation.y = Math.PI * 0.08;
    group.add(ring);

    const ring2Geo = new THREE.TorusGeometry(1.48, 0.01, 16, 128);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#75ddf5'),
      transparent: true,
      opacity: 0.4,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI * 0.56;
    ring2.rotation.z = -Math.PI * 0.14;
    group.add(ring2);

    // Soft depth glow around the orb
    const glowGeo = new THREE.SphereGeometry(1.2, 64, 64);
    const glowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#246bfd'),
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    group.add(glow);

    let targetX = 0;
    let targetY = 0;
    const onMove = (e: MouseEvent) => {
      if (reducedMotion) return;
      const rect = host.getBoundingClientRect();
      targetY = ((e.clientX - (rect.left + rect.width / 2)) / window.innerWidth) * 0.85;
      targetX = ((e.clientY - (rect.top + rect.height / 2)) / window.innerHeight) * 0.55;
    };

    window.addEventListener('mousemove', onMove, { passive: true });

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const t = clock.getElapsedTime();
      const speed = powerMode === 'power-saver' ? 0.4 : 1;

      group.rotation.y += (targetY - group.rotation.y) * 0.06;
      group.rotation.x += (targetX - group.rotation.x) * 0.06;

      innerCore.rotation.y = t * 0.55 * speed;
      innerCore.rotation.x = t * 0.28 * speed;
      innerCore.scale.setScalar(1 + Math.sin(t * 1.8) * 0.035);

      ring.rotation.z = t * 0.26 * speed;
      ring2.rotation.z = -t * 0.18 * speed;

      renderer.render(scene, camera);
    };

    renderer.render(scene, camera);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      outerGeo.dispose();
      outerMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [size, fallback, reducedMotion, powerMode]);

  return (
    <div
      className={`ai-orb-shell ${compact ? 'compact' : ''}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {fallback ? (
        <div className="ai-orb-fallback">
          <svg viewBox="0 0 64 64" width={size * 0.36} height={size * 0.36} fill="none">
            <path
              d="M32 4C34 22 42 30 60 32C42 34 34 42 32 60C30 42 22 34 4 32C22 30 30 22 32 4Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      ) : (
        <div ref={hostRef} className="ai-orb-canvas" />
      )}
    </div>
  );
};
