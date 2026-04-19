'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CardType } from '@/engine/types';

interface ChaosAnimationProps {
  enactedCard: CardType | null;
  onComplete: () => void;
}

/**
 * ChaosAnimation — dramatic animation when 3 consecutive elections fail.
 * Screen shakes, alarm effect, then reveals the auto-enacted card.
 */
export function ChaosAnimation({ enactedCard, onComplete }: ChaosAnimationProps) {
  const [phase, setPhase] = useState<'shake' | 'reveal' | 'done'>('shake');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('reveal'), 1500);
    const t2 = setTimeout(() => setPhase('done'), 3500);
    const t3 = setTimeout(onComplete, 4000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
    >
      {phase === 'shake' && (
        <motion.div
          animate={{
            x: [0, -10, 10, -8, 8, -5, 5, 0],
            y: [0, -5, 5, -3, 3, -2, 2, 0],
          }}
          transition={{ duration: 0.8, repeat: 1 }}
          className="text-center space-y-4"
        >
          <motion.p
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className="text-5xl font-black text-regime-accent"
          >
            فوضى!
          </motion.p>
          <p className="text-xl text-text-light/60">
            3 انتخابات فاشلة متتالية
          </p>
          <p className="text-lg text-gold-accent">
            سيتم إقرار أول مشروع قانون تلقائياً
          </p>
        </motion.div>
      )}

      {phase === 'reveal' && enactedCard && (
        <motion.div
          initial={{ scale: 0, rotate: 180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="text-center space-y-6"
        >
          <div className={`w-36 h-52 rounded-2xl border-4 mx-auto flex flex-col items-center justify-center gap-3
            ${enactedCard === CardType.PEOPLES_DEMAND
              ? 'border-revolution-accent bg-revolution-primary/80'
              : 'border-regime-accent bg-regime-primary/80'
            }`}
          >
            <span className="text-5xl">
              {enactedCard === CardType.PEOPLES_DEMAND ? '🕊️' : '⛓️'}
            </span>
            <span className="text-lg font-black text-white">
              {enactedCard === CardType.PEOPLES_DEMAND ? 'مطلب شعبي' : 'إجراء قمعي'}
            </span>
          </div>
          <p className="text-lg text-text-light/50">
            تم إقراره تلقائياً بسبب الفوضى
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
