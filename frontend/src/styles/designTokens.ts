/**
 * Agent OS — Centralized Design System Tokens
 * Follows the 60:30:10 color distribution and an 8-point spacing grid.
 */
export const colors = {
  // 60% – Primary neutral surfaces
  surfaceSoft: '#F7F9FF',
  surfaceCool: '#EDF2FF',
  surfaceGlass: 'rgba(255, 255, 255, 0.72)',

  // Single consistent accent color (blue-violet) for active states, highlights,
  // focus indicators and primary actions. Lighter/darker shades derive from this.
  accent: '#246BFD',
  accentLight: 'rgba(36, 107, 253, 0.14)',
  accentDark: '#1746C8',
  accentFaint: 'rgba(36, 107, 253, 0.08)',

  // 30% – Supporting blue / lavender surfaces (retained for secondary emphasis)
  blue: '#246BFD',
  blueDeep: '#1746C8',
  lavender: '#A99AFF',
  cyan: '#75DDF5',

  // 10% – Semantic system state colors (preserved — NOT decorative accents)
  success: '#16B978',
  warning: '#F59E0B',
  error: '#E5484D',
} as const;

export const spacing = {
  1: '8px',
  2: '16px',
  3: '24px',
  4: '32px',
  5: '40px',
  6: '48px',
  8: '64px',
} as const;

export const radii = {
  btn: '12px',
  card: '16px',
  panel: '20px',
  pill: '999px',
} as const;

export const typography = {
  fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  scale: {
    display: '36px',
    pageTitle: '24px',
    section: '16px',
    card: '14px',
    body: '13.5px',
    caption: '12px',
  },
} as const;

export const glassTokens = {
  primary: 'glass-variant-primary',
  secondary: 'glass-variant-secondary',
  floating: 'glass-variant-floating',
  button: 'glass-variant-button',
  modal: 'glass-variant-modal',
  nav: 'glass-variant-nav',
} as const;
