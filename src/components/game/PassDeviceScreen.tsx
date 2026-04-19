'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';

interface PassDeviceScreenProps {
  nextPlayerName: string;
  onReady: () => void;
}

/**
 * PassDeviceScreen — shown between player turns in pass-and-play mode.
 * Covers the screen to prevent peeking, then reveals after confirmation.
 */
export function PassDeviceScreen({ nextPlayerName, onReady }: PassDeviceScreenProps) {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-bg-dark flex flex-col items-center justify-center p-6"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center space-y-8 max-w-sm"
      >
        {/* Shield icon */}
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ repeat: 2, duration: 3 }}
          className="text-6xl"
        >
          🛡️
        </motion.div>

        {/* Instructions */}
        <div className="space-y-3">
          <p className="text-text-light/40 text-lg">مرر الجهاز إلى</p>
          <p className="text-3xl font-black text-gold-accent">{nextPlayerName}</p>
          <p className="text-text-light/30 text-sm">
            تأكد أن لا أحد غيرك يرى الشاشة
          </p>
        </div>

        {/* Two-step confirmation to prevent accidental reveal */}
        {!confirmed ? (
          <Button variant="ghost" size="lg" onClick={() => setConfirmed(true)}>
            أنا {nextPlayerName} — الجهاز عندي
          </Button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button variant="gold" size="lg" onClick={onReady}>
              أنا مستعد — اعرض دوري
            </Button>
          </motion.div>
        )}
      </motion.div>

      {/* Warning text */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-6 text-text-light/15 text-xs text-center"
      >
        اللعب المحلي — الجهاز يُمرر بين اللاعبين
      </motion.p>
    </motion.div>
  );
}
