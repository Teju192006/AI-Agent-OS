import React from 'react';
import type { GlassVariant } from '../../types';

interface GlassCardProps extends React.HTMLAttributes<HTMLElement> {
  variant?: GlassVariant;
  interactive?: boolean;
  as?: 'div' | 'section' | 'article' | 'aside' | 'button';
  padding?: string | number;
  children: React.ReactNode;
}

/**
 * Reusable GlassCard foundation used across all Agent OS modules.
 * Supports 6 glass treatments while maintaining contrast and legibility.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  variant = 'primary',
  interactive = false,
  as = 'div',
  padding,
  className = '',
  style,
  children,
  ...rest
}) => {
  const Tag = as as React.ElementType;
  const classes = [
    'aos-glass',
    `aos-glass--${variant}`,
    interactive ? 'aos-glass--interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      className={classes}
      style={padding !== undefined ? { padding, ...style } : style}
      type={as === 'button' ? 'button' : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
};
