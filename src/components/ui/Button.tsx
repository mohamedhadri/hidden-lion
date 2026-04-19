'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

type ButtonVariant = 'revolution' | 'regime' | 'gold' | 'ghost';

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

const variantStyles: Record<ButtonVariant, string> = {
  revolution: 'bg-revolution-primary hover:bg-revolution-accent text-white',
  regime: 'bg-regime-primary hover:bg-regime-accent text-white',
  gold: 'bg-gold-accent hover:bg-gold-dark text-bg-dark',
  ghost: 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-text-light',
};

const disabledVariantStyles: Record<ButtonVariant, string> = {
  revolution: 'bg-revolution-primary text-white',
  regime: 'bg-regime-primary text-white',
  gold: 'bg-gold-accent text-bg-dark',
  ghost: 'bg-white/5 border border-white/10 text-text-light',
};

const sizeStyles = {
  sm: 'py-2 px-4 text-sm rounded-lg',
  md: 'py-3 px-6 text-base rounded-xl',
  lg: 'py-4 px-8 text-lg rounded-xl',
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
  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`font-bold transition-all cursor-pointer
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-dark
        ${disabled ? disabledVariantStyles[variant] : variantStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-40 cursor-not-allowed' : ''}
        ${className}`}
    >
      {children}
    </motion.button>
  );
}
