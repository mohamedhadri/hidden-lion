'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { CardType } from '@/engine/types';

interface LawCardProps {
  type: CardType;
  faceDown?: boolean;
  selected?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * LawCard — renders a People's Demand (green) or Oppressive Measure (red) card.
 */
export function LawCard({ type, faceDown = false, selected = false, onClick, size = 'md', className = '' }: LawCardProps) {
  const sizes = {
    sm: 'w-16 h-24 text-xs',
    md: 'w-24 h-36 text-sm',
    lg: 'w-32 h-48 text-base',
  };

  const isGreen = type === CardType.PEOPLES_DEMAND;

  if (faceDown) {
    return (
      <motion.button
        whileHover={onClick ? { scale: 1.05 } : undefined}
        whileTap={onClick ? { scale: 0.95 } : undefined}
        onClick={onClick}
        className={`${sizes[size]} rounded-xl border-2 border-brown-border
                    bg-gradient-to-b from-brown-border/40 to-brown-border/20
                    flex items-center justify-center
                    ${onClick ? 'cursor-pointer hover:border-gold-accent' : 'cursor-default'}
                    ${className}`}
      >
        <div className="text-2xl opacity-30">🃏</div>
      </motion.button>
    );
  }

  return (
    <motion.button
      whileHover={onClick ? { scale: 1.05, y: -4 } : undefined}
      whileTap={onClick ? { scale: 0.95 } : undefined}
      onClick={onClick}
      className={`${sizes[size]} rounded-xl border-2 flex flex-col items-center justify-center gap-2 p-2
                  transition-all duration-200
                  ${isGreen
                    ? 'border-revolution-primary bg-gradient-to-b from-revolution-primary/30 to-revolution-dark/40 text-revolution-accent'
                    : 'border-regime-primary bg-gradient-to-b from-regime-primary/30 to-regime-dark/40 text-regime-accent'
                  }
                  ${selected
                    ? 'ring-2 ring-gold-accent ring-offset-2 ring-offset-bg-dark scale-105'
                    : ''
                  }
                  ${onClick ? 'cursor-pointer' : 'cursor-default'}
                  ${className}`}
    >
      <div className="w-10 h-10 rounded-full overflow-hidden">
        <Image
          src={isGreen ? '/images/emblems/revolution-dove.png' : '/images/emblems/regime-skull.png'}
          alt={isGreen ? 'مطلب شعبي' : 'إجراء قمعي'}
          width={40}
          height={40}
          className="w-full h-full object-cover"
        />
      </div>
      <span className="font-bold text-center leading-tight">
        {isGreen ? 'مطلب\nشعبي' : 'إجراء\nقمعي'}
      </span>
    </motion.button>
  );
}

interface VoteCardProps {
  vote: 'approve' | 'disapprove';
  faceDown?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * VoteCard — renders an Approve (موافق) or Disapprove (غير موافق) card.
 */
export function VoteCard({ vote, faceDown = false, onClick, disabled = false, size = 'md' }: VoteCardProps) {
  const sizes = {
    sm: 'w-14 h-20 text-xs',
    md: 'w-20 h-28 text-sm',
    lg: 'w-28 h-40 text-base',
  };

  const isApprove = vote === 'approve';

  if (faceDown) {
    return (
      <div className={`${sizes[size]} rounded-lg border border-brown-border/50
                       bg-brown-border/20 flex items-center justify-center`}>
        <span className="text-lg opacity-30">?</span>
      </div>
    );
  }

  return (
    <motion.button
      whileHover={onClick && !disabled ? { scale: 1.08, y: -6 } : undefined}
      whileTap={onClick && !disabled ? { scale: 0.95 } : undefined}
      onClick={disabled ? undefined : onClick}
      aria-label={isApprove ? 'موافق' : 'غير موافق'}
      className={`${sizes[size]} rounded-lg border-2 flex flex-col items-center justify-center gap-1 p-2
                  transition-all duration-200
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-accent
                  ${isApprove
                    ? 'border-revolution-primary bg-revolution-primary/20 text-revolution-accent'
                    : 'border-regime-primary bg-regime-primary/20 text-regime-accent'
                  }
                  ${onClick && !disabled ? 'cursor-pointer' : 'cursor-default'}
                  ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span className="text-xl">{isApprove ? '✓' : '✗'}</span>
      <span className="font-bold">{isApprove ? 'موافق' : 'غير موافق'}</span>
    </motion.button>
  );
}
