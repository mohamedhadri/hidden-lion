'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { GameOverReason, Role, Party, PublicPlayer } from '@/engine/types';
import { WIN_REASONS, ROLE_NAMES } from '@/lib/constants';
import { getRoleImageForPlayer, getPartyEmblem } from '@/lib/assets';
import { Button } from '@/components/ui/Button';

interface GameOverScreenProps {
  winner: 'revolution' | 'regime';
  reason: GameOverReason;
  allRoles: Record<string, Role>;
  players: PublicPlayer[];
  onPlayAgain: () => void;
  onExit: () => void;
}

/**
 * GameOverScreen — cinematic win/lose screen with full role reveal.
 */
export function GameOverScreen({
  winner,
  reason,
  allRoles,
  players,
  onPlayAgain,
  onExit,
}: GameOverScreenProps) {
  const isRevolution = winner === 'revolution';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 overflow-y-auto"
      style={{
        background: isRevolution
          ? 'linear-gradient(135deg, #0d4a36 0%, #1a1a2e 50%, #1a7a5c 100%)'
          : 'linear-gradient(135deg, #5c1f1f 0%, #1a1a2e 50%, #8b3a3a 100%)',
      }}
    >
      {/* Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.div
            key={i}
            className={`absolute w-2 h-2 rounded-full ${isRevolution ? 'bg-revolution-accent' : 'bg-regime-accent'}`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -200],
              opacity: [0, 0.8, 0],
              scale: [0, 1, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: 3 + Math.random() * 2,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center max-w-md mx-auto space-y-8">
        {/* Winner announcement */}
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 150, delay: 0.3 }}
        >
          <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-2 border-white/20">
            <Image
              src={getPartyEmblem(isRevolution ? Party.REVOLUTION : Party.REGIME)}
              alt={isRevolution ? 'الثورة' : 'النظام'}
              width={96}
              height={96}
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className={`text-4xl md:text-5xl font-black ${
            isRevolution ? 'text-revolution-accent' : 'text-regime-accent'
          }`}>
            {isRevolution ? 'انتصرت الثورة!' : 'انتصر النظام!'}
          </h1>
        </motion.div>

        {/* Reason */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-lg text-text-light/60"
        >
          {WIN_REASONS[reason]}
        </motion.p>

        {/* Role reveal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-bold text-gold-accent mb-4">كشف الهويات</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {players.map((player, i) => {
              const role = allRoles[player.id];
              const isRegime = role === Role.HIDDEN_LION || role === Role.LOYALIST;

              return (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.5 + i * 0.15 }}
                  className={`py-2 px-2 rounded-xl border flex items-center gap-2
                    ${isRegime
                      ? 'border-regime-primary/40 bg-regime-primary/10'
                      : 'border-revolution-primary/40 bg-revolution-primary/10'
                    }
                    ${!player.isAlive ? 'opacity-50' : ''}`}
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={getRoleImageForPlayer(role, i)}
                      alt={ROLE_NAMES[role]}
                      width={40}
                      height={40}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-right min-w-0">
                    <p className={`font-bold truncate text-sm ${!player.isAlive ? 'line-through' : ''}`}>
                      {player.name}
                    </p>
                    <p className={`text-xs ${isRegime ? 'text-regime-accent' : 'text-revolution-accent'}`}>
                      {ROLE_NAMES[role]}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          className="flex gap-3 justify-center pt-4"
        >
          <Button variant="gold" onClick={onPlayAgain}>
            العب مرة أخرى
          </Button>
          <Button variant="ghost" onClick={onExit}>
            الرئيسية
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
