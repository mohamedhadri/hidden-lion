'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PublicPlayer } from '@/engine/types';

interface VoteResultsProps {
  players: PublicPlayer[];
  votes: Record<string, 'approve' | 'disapprove'>;
  passed: boolean;
  onComplete: () => void;
}

/**
 * VoteResults — animated sequential reveal of each player's vote.
 */
export function VoteResults({ players, votes, passed, onComplete }: VoteResultsProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const alivePlayers = players.filter(p => p.isAlive);
  const approveCount = Object.values(votes).filter(v => v === 'approve').length;
  const disapproveCount = Object.values(votes).filter(v => v === 'disapprove').length;

  useEffect(() => {
    if (revealedCount < alivePlayers.length) {
      const timer = setTimeout(() => {
        setRevealedCount(prev => prev + 1);
      }, 400);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => setShowResult(true), 600);
      return () => clearTimeout(timer);
    }
  }, [revealedCount, alivePlayers.length]);

  useEffect(() => {
    if (showResult) {
      const timer = setTimeout(onComplete, 2500);
      return () => clearTimeout(timer);
    }
  }, [showResult, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full text-center space-y-6"
    >
      <p className="text-lg font-bold text-gold-accent">نتائج التصويت</p>

      {/* Vote reveal grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {alivePlayers.map((player, i) => {
          const vote = votes[player.id];
          const isRevealed = i < revealedCount;

          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0.5 }}
              animate={isRevealed ? { opacity: 1 } : {}}
              className="relative"
            >
              <div className={`py-2 px-3 rounded-lg text-sm flex items-center gap-2
                ${isRevealed
                  ? vote === 'approve'
                    ? 'bg-revolution-primary/20 border border-revolution-primary/40'
                    : 'bg-regime-primary/20 border border-regime-primary/40'
                  : 'bg-white/5 border border-white/10'
                }`}
              >
                <span className="truncate">{player.name}</span>
                <AnimatePresence>
                  {isRevealed && (
                    <motion.span
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                      className={`mr-auto font-bold text-lg
                        ${vote === 'approve' ? 'text-revolution-accent' : 'text-regime-accent'}`}
                    >
                      {vote === 'approve' ? '✓' : '✗'}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Count */}
      <div className="flex justify-center gap-8 text-sm">
        <div className="text-revolution-accent">
          <span className="text-2xl font-bold">{approveCount}</span>
          <p>موافق</p>
        </div>
        <div className="text-regime-accent">
          <span className="text-2xl font-bold">{disapproveCount}</span>
          <p>غير موافق</p>
        </div>
      </div>

      {/* Result */}
      <AnimatePresence>
        {showResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className={`py-4 px-8 rounded-2xl text-2xl font-black
              ${passed
                ? 'bg-revolution-primary/30 text-revolution-accent border border-revolution-accent/30'
                : 'bg-regime-primary/30 text-regime-accent border border-regime-accent/30'
              }`}
          >
            {passed ? 'تمت الموافقة ✓' : 'تم الرفض ✗'}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
