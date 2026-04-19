'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CardType } from '@/engine/types';

interface PolicyEnactedProps {
  cardType: CardType;
  greenCount: number;
  redCount: number;
  onComplete: () => void;
}

/**
 * PolicyEnacted — dramatic full-screen animation when a law card is enacted.
 */
export function PolicyEnacted({ cardType, greenCount, redCount, onComplete }: PolicyEnactedProps) {
  const [phase, setPhase] = useState<'reveal' | 'impact' | 'done'>('reveal');
  const isGreen = cardType === CardType.PEOPLES_DEMAND;

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('impact'), 1200);
    const t2 = setTimeout(() => setPhase('done'), 2800);
    const t3 = setTimeout(onComplete, 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-center justify-center"
      style={{
        background: isGreen
          ? 'radial-gradient(circle, rgba(26,122,92,0.3) 0%, rgba(26,26,46,0.95) 70%)'
          : 'radial-gradient(circle, rgba(139,58,58,0.3) 0%, rgba(26,26,46,0.95) 70%)',
      }}
    >
      <AnimatePresence mode="wait">
        {phase === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className={`w-40 h-56 rounded-2xl border-4 flex flex-col items-center justify-center gap-3
              ${isGreen
                ? 'border-revolution-accent bg-gradient-to-b from-revolution-primary to-revolution-dark'
                : 'border-regime-accent bg-gradient-to-b from-regime-primary to-regime-dark'
              }`}
          >
            <motion.span
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="text-5xl"
            >
              {isGreen ? '🕊️' : '⛓️'}
            </motion.span>
            <span className="text-xl font-black text-white text-center leading-tight">
              {isGreen ? 'مطلب\nشعبي' : 'إجراء\nقمعي'}
            </span>
          </motion.div>
        )}

        {phase === 'impact' && (
          <motion.div
            key="impact"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-4"
          >
            <motion.p
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              className={`text-3xl font-black ${isGreen ? 'text-revolution-accent' : 'text-regime-accent'}`}
            >
              {isGreen ? 'تم إقرار مطلب شعبي!' : 'تم فرض إجراء قمعي!'}
            </motion.p>
            <div className="flex gap-8 justify-center text-lg">
              <div className="text-center">
                <span className="text-revolution-accent font-bold text-2xl">{greenCount}</span>
                <p className="text-xs text-text-light/40">شعبي</p>
              </div>
              <div className="text-center">
                <span className="text-regime-accent font-bold text-2xl">{redCount}</span>
                <p className="text-xs text-text-light/40">قمعي</p>
              </div>
            </div>

            {/* Pulse rings */}
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className={`absolute inset-0 rounded-full border-2 pointer-events-none
                  ${isGreen ? 'border-revolution-accent/20' : 'border-regime-accent/20'}`}
                initial={{ scale: 0.5, opacity: 0.8 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{ delay: i * 0.2, duration: 1.5 }}
                style={{ margin: 'auto', width: 100, height: 100 }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
