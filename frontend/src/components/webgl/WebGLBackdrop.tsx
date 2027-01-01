import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useAppStore } from '../../stores/useAppStore';

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Subtle Three.js WebGL ambient environmental background.
 * - Pauses rendering when tab is hidden
 * - Reduces animation rate in Power Saver mode
 * - Respects prefers-reduced-motion
 * - Gracefully falls back to CSS gradient if WebGL is unavailable
 */
export const WebGLBackdrop: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { theme, powerMode } = useAppStore();
  const [webglReady, setWebglReady] = useState<boolean>(() =>
    typeof window !== 'undefined' ? supportsWebGL() : false,
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !webglReady) return;

    const isDark =
      theme === 'dark' ||
      (theme === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: powerMode === 'power-saver' ? 'low-power' : 'default',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, powerMode === 'power-saver' ? 1 : 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uDark: { value: isDark ? 1.0 : 0.0 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;
        uniform float uTime;
        uniform vec2 uResolution;
        uniform vec2 uMouse;
        uniform float uDark;
        varying vec2 vUv;

        void main() {
          vec2 uv = vUv;
          float t = uTime * 0.14;

          vec2 p1 = vec2(0.18 + sin(t) * 0.08, 0.25 + cos(t * 0.8) * 0.07);
          vec2 p2 = vec2(0.82 + cos(t * 0.9) * 0.07, 0.72 + sin(t * 0.7) * 0.08);
          vec2 p3 = mix(vec2(0.55, 0.18), uMouse, 0.18);

          float d1 = smoothstep(0.75, 0.0, length(uv - p1));
          float d2 = smoothstep(0.8, 0.0, length(uv - p2));
          float d3 = smoothstep(0.65, 0.0, length(uv - p3));

          vec3 lightBase = vec3(0.93, 0.95, 1.0);
          vec3 lightBlue = vec3(0.76, 0.86, 1.0);
          vec3 lightLav  = vec3(0.84, 0.81, 1.0);
          vec3 lightCyan = vec3(0.78, 0.95, 1.0);

          vec3 darkBase = vec3(0.04, 0.06, 0.12);
          vec3 darkBlue = vec3(0.09, 0.18, 0.36);
          vec3 darkLav  = vec3(0.16, 0.11, 0.32);
          vec3 darkCyan = vec3(0.05, 0.20, 0.30);

          vec3 colLight = lightBase;
          colLight = mix(colLight, lightBlue, d1 * 0.65);
          colLight = mix(colLight, lightLav,  d2 * 0.55);
          colLight = mix(colLight, lightCyan, d3 * 0.32);

          vec3 colDark = darkBase;
          colDark = mix(colDark, darkBlue, d1 * 0.65);
          colDark = mix(colDark, darkLav,  d2 * 0.55);
          colDark = mix(colDark, darkCyan, d3 * 0.32);

          vec3 col = mix(colLight, colDark, uDark);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (reducedMotion) return;
      uniforms.uMouse.value.set(
        e.clientX / Math.max(window.innerWidth, 1),
        1 - e.clientY / Math.max(window.innerHeight, 1),
      );
    };

    let rafId = 0;
    let lastRender = 0;
    const targetInterval = powerMode === 'power-saver' ? 80 : 33;

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (document.hidden) return;
      if (reducedMotion) {
        renderer.render(scene, camera);
        cancelAnimationFrame(rafId);
        return;
      }
      if (now - lastRender < targetInterval) return;
      lastRender = now;
      uniforms.uTime.value = now * 0.001;
      renderer.render(scene, camera);
    };

    renderer.render(scene, camera);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme, powerMode, reducedMotion, webglReady]);

  return (
    <div
      ref={containerRef}
      className={`webgl-backdrop ${webglReady ? 'webgl-active' : 'webgl-fallback'}`}
      aria-hidden="true"
    />
  );
};
