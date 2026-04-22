'use client';

import { ReactNode } from 'react';

type ButtonVariant = 'primary' | 'revolution' | 'regime' | 'gold' | 'ghost';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  'aria-label'?: string;
}

// Maps variant to the global .btn-* utility class defined in globals.css.
const variantClass: Record<ButtonVariant, string> = {
  primary: 'btn-primary',
  revolution: 'btn-revolution',
  regime: 'btn-regime',
  gold: 'btn-primary',
  ghost: 'btn-ghost',
};

export function Button({
  children,
  onClick,
  variant = 'ghost',
  disabled = false,
  fullWidth = false,
  size = 'md',
  className = '',
  'aria-label': ariaLabel,
}: ButtonProps) {
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '';
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`btn ${variantClass[variant]} ${sizeClass} ${className}`}
      style={fullWidth ? { width: '100%' } : undefined}
    >
      {children}
    </button>
  );
}
