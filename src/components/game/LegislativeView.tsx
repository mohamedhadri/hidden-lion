'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CardType } from '@/engine/types';
import { LawCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ANIMATION_DURATIONS } from '@/lib/constants';

interface PresidentViewProps {
  cards: CardType[];
  onDiscard: (cardIndex: number) => void;
}

/**
 * PresidentLegislativeView — President sees 3 cards and discards 1.
 */
export function PresidentLegislativeView({ cards, onDiscard }: PresidentViewProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = () => {
    if (selectedIndex === null) return;
    setConfirmed(true);
    setTimeout(() => onDiscard(selectedIndex), ANIMATION_DURATIONS.cardFlip);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full text-center space-y-6"
    >
      <div>
        <h3 className="text-xl font-bold text-gold-accent mb-1">الجلسة التشريعية</h3>
        <p className="text-sm text-text-light/40">
          اختر مشروعاً <span className="text-regime-accent">للإهمال</span> ومرر الباقي لرئيس المجلس
        </p>
      </div>

      {/* Cards */}
      <div className="flex gap-4 justify-center">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30, rotateY: 180 }}
            animate={{ opacity: 1, y: 0, rotateY: 0 }}
            transition={{ delay: 0.3 + i * 0.2, duration: 0.5 }}
          >
            <LawCard
              type={card}
              size="lg"
              selected={selectedIndex === i}
              onClick={confirmed ? undefined : () => setSelectedIndex(i)}
            />
          </motion.div>
        ))}
      </div>

      {/* Selection indicator */}
      {selectedIndex !== null && !confirmed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <p className="text-sm text-regime-accent">
            سيتم إهمال: {cards[selectedIndex] === CardType.PEOPLES_DEMAND ? 'مطلب شعبي' : 'إجراء قمعي'}
          </p>
          <Button variant="regime" onClick={handleConfirm}>
            تأكيد الإهمال
          </Button>
        </motion.div>
      )}

      {confirmed && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-text-light/40"
        >
          جاري تمرير المشاريع لرئيس المجلس...
        </motion.p>
      )}
    </motion.div>
  );
}

interface CouncilViewProps {
  cards: CardType[];
  vetoUnlocked: boolean;
  onDiscard: (cardIndex: number) => void;
  onVeto: () => void;
}

/**
 * CouncilLegislativeView — Council President sees 2 cards, discards 1 (or vetos).
 */
export function CouncilLegislativeView({ cards, vetoUnlocked, onDiscard, onVeto }: CouncilViewProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = () => {
    if (selectedIndex === null) return;
    setConfirmed(true);
    setTimeout(() => onDiscard(selectedIndex), ANIMATION_DURATIONS.cardFlip);
  };

  // The enacted card is the one NOT selected
  const enactedIndex = selectedIndex !== null ? (selectedIndex === 0 ? 1 : 0) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full text-center space-y-6"
    >
      <div>
        <h3 className="text-xl font-bold text-gold-accent mb-1">الجلسة التشريعية</h3>
        <p className="text-sm text-text-light/40">
          اختر مشروعاً <span className="text-regime-accent">للإهمال</span> — الآخر سيُقرّ
        </p>
      </div>

      {/* Cards */}
      <div className="flex gap-6 justify-center">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: i === 0 ? -30 : 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.2 }}
          >
            <LawCard
              type={card}
              size="lg"
              selected={selectedIndex === i}
              onClick={confirmed ? undefined : () => setSelectedIndex(i)}
            />
          </motion.div>
        ))}
      </div>

      {/* Selection info */}
      {selectedIndex !== null && !confirmed && enactedIndex !== null && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <p className="text-sm">
            <span className="text-regime-accent">إهمال:</span>{' '}
            {cards[selectedIndex] === CardType.PEOPLES_DEMAND ? 'مطلب شعبي' : 'إجراء قمعي'}
            {' | '}
            <span className="text-revolution-accent">إقرار:</span>{' '}
            {cards[enactedIndex] === CardType.PEOPLES_DEMAND ? 'مطلب شعبي' : 'إجراء قمعي'}
          </p>
          <Button variant="gold" onClick={handleConfirm}>
            تأكيد وإقرار
          </Button>
        </motion.div>
      )}

      {/* Veto option */}
      {vetoUnlocked && !confirmed && (
        <div className="pt-2 border-t border-white/10">
          <Button variant="ghost" size="sm" onClick={onVeto}>
            🛡️ استخدام حق النقض
          </Button>
        </div>
      )}
    </motion.div>
  );
}

/**
 * WaitingForLegislative — shown to other players during the legislative session.
 */
export function WaitingForLegislative() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center space-y-4 py-12"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
        className="text-4xl mx-auto w-fit"
      >
        🏛️
      </motion.div>
      <p className="text-xl text-text-light/40">الجلسة التشريعية جارية...</p>
      <p className="text-sm text-text-light/20">
        الرئيس ورئيس المجلس يتخذان القرار
      </p>
    </motion.div>
  );
}
