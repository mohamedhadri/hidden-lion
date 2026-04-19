'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { ExecutivePower, PublicPlayer, Party, CardType } from '@/engine/types';
import { POWER_NAMES, PARTY_NAMES } from '@/lib/constants';
import { getPartyEmblem } from '@/lib/assets';
import { PlayerCircle } from './PlayerCircle';
import { LawCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface ExecutiveActionProps {
  power: ExecutivePower;
  players: PublicPlayer[];
  myPlayerId: string;
  presidentId: string;
  isPresident: boolean;
  onInvestigate?: (targetId: string) => void;
  onSpecialElection?: (targetId: string) => void;
  onPolicyPeek?: () => void;
  onExecution?: (targetId: string) => void;
  investigationResult?: Party | null;
  policyPeekCards?: CardType[];
}

/**
 * ExecutiveAction — UI for each presidential power.
 */
export function ExecutiveAction({
  power,
  players,
  myPlayerId,
  presidentId,
  isPresident,
  onInvestigate,
  onSpecialElection,
  onPolicyPeek,
  onExecution,
  investigationResult,
  policyPeekCards,
}: ExecutiveActionProps) {
  const [confirmedTarget, setConfirmedTarget] = useState<string | null>(null);

  const presidentName = players.find(p => p.id === presidentId)?.name || '';

  // Non-president sees waiting screen
  if (!isPresident) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center space-y-4 py-8"
      >
        <div className="text-4xl">
          {power === ExecutivePower.INVESTIGATE && '🔍'}
          {power === ExecutivePower.SPECIAL_ELECTION && '🗳️'}
          {power === ExecutivePower.POLICY_PEEK && '👁️'}
          {power === ExecutivePower.EXECUTION && '⚔️'}
        </div>
        <p className="text-xl text-gold-accent font-bold">{POWER_NAMES[power]}</p>
        <p className="text-text-light/40">
          الرئيس <span className="text-gold-accent">{presidentName}</span> يمارس صلاحياته...
        </p>
      </motion.div>
    );
  }

  // INVESTIGATE LOYALTY
  if (power === ExecutivePower.INVESTIGATE) {
    const eligiblePlayers = players
      .filter(p => p.isAlive && p.id !== myPlayerId)
      .map(p => p.id);

    if (investigationResult !== null && investigationResult !== undefined) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-6"
        >
          <p className="text-lg text-gold-accent font-bold">نتيجة التحقيق</p>
          <motion.div
            initial={{ scale: 0, rotateY: 180 }}
            animate={{ scale: 1, rotateY: 0 }}
            transition={{ type: 'spring', stiffness: 150 }}
            className={`mx-auto w-48 py-6 rounded-2xl border-2
              ${investigationResult === Party.REVOLUTION
                ? 'border-revolution-primary bg-revolution-primary/20'
                : 'border-regime-primary bg-regime-primary/20'
              }`}
          >
            <div className="w-20 h-20 mx-auto mb-3 rounded-full overflow-hidden">
              <Image
                src={getPartyEmblem(investigationResult)}
                alt={PARTY_NAMES[investigationResult]}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            </div>
            <p className={`text-xl font-bold
              ${investigationResult === Party.REVOLUTION ? 'text-revolution-accent' : 'text-regime-accent'}`}
            >
              {PARTY_NAMES[investigationResult]}
            </p>
          </motion.div>
          <p className="text-xs text-text-light/30">
            يمكنك إخبار الآخرين بما رأيت... أو الكذب
          </p>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full space-y-6 text-center"
      >
        <div>
          <p className="text-4xl mb-2">🔍</p>
          <h3 className="text-xl font-bold text-gold-accent">التحقق من الولاء</h3>
          <p className="text-sm text-text-light/40 mt-1">اختر لاعباً لتطلع على انتمائه الحزبي سراً</p>
        </div>
        <PlayerCircle
          players={players}
          presidentId={presidentId}
          councilCandidateId={null}
          myPlayerId={myPlayerId}
          selectablePlayers={eligiblePlayers}
          onPlayerClick={(id) => onInvestigate?.(id)}
          highlightColor="gold"
        />
      </motion.div>
    );
  }

  // SPECIAL ELECTION
  if (power === ExecutivePower.SPECIAL_ELECTION) {
    const eligiblePlayers = players
      .filter(p => p.isAlive && p.id !== myPlayerId)
      .map(p => p.id);

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full space-y-6 text-center"
      >
        <div>
          <p className="text-4xl mb-2">🗳️</p>
          <h3 className="text-xl font-bold text-gold-accent">انتخابات طارئة</h3>
          <p className="text-sm text-text-light/40 mt-1">اختر أي لاعب ليكون الرئيس القادم</p>
        </div>
        <PlayerCircle
          players={players}
          presidentId={presidentId}
          councilCandidateId={null}
          myPlayerId={myPlayerId}
          selectablePlayers={eligiblePlayers}
          onPlayerClick={(id) => onSpecialElection?.(id)}
          highlightColor="gold"
        />
      </motion.div>
    );
  }

  // POLICY PEEK
  if (power === ExecutivePower.POLICY_PEEK) {
    if (policyPeekCards && policyPeekCards.length > 0) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-6"
        >
          <p className="text-lg text-gold-accent font-bold">أعلى 3 بطاقات في كومة السحب</p>
          <div className="flex gap-4 justify-center">
            {policyPeekCards.map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.3 }}
              >
                <LawCard type={card} size="lg" />
              </motion.div>
            ))}
          </div>
          <p className="text-xs text-text-light/30">
            هذه المعلومة سرية — يمكنك مشاركتها أو إخفاءها
          </p>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6"
      >
        <div>
          <p className="text-4xl mb-2">👁️</p>
          <h3 className="text-xl font-bold text-gold-accent">الاطلاع على الأجندة</h3>
          <p className="text-sm text-text-light/40 mt-1">اطلع سراً على أعلى 3 بطاقات في كومة السحب</p>
        </div>
        <Button variant="gold" size="lg" onClick={() => onPolicyPeek?.()}>
          اكشف البطاقات
        </Button>
      </motion.div>
    );
  }

  // EXECUTION
  if (power === ExecutivePower.EXECUTION) {
    const eligiblePlayers = players
      .filter(p => p.isAlive && p.id !== myPlayerId)
      .map(p => p.id);

    if (confirmedTarget) {
      const targetName = players.find(p => p.id === confirmedTarget)?.name || '';
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-4"
        >
          <p className="text-lg">
            هل تؤكد اعتقال <span className="text-regime-accent font-bold">{targetName}</span>؟
          </p>
          <div className="flex gap-4 justify-center">
            <Button variant="regime" onClick={() => {
              onExecution?.(confirmedTarget);
              setConfirmedTarget(null);
            }}>
              ⚔️ نفّذ الاعتقال
            </Button>
            <Button variant="ghost" onClick={() => setConfirmedTarget(null)}>
              تراجع
            </Button>
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full space-y-6 text-center"
      >
        <div>
          <p className="text-4xl mb-2">⚔️</p>
          <h3 className="text-xl font-bold text-regime-accent">الاعتقال</h3>
          <p className="text-sm text-text-light/40 mt-1">
            اختر لاعباً لاعتقاله — إذا كان الأسد الخفي تفوز الثورة فوراً!
          </p>
        </div>
        <PlayerCircle
          players={players}
          presidentId={presidentId}
          councilCandidateId={null}
          myPlayerId={myPlayerId}
          selectablePlayers={eligiblePlayers}
          onPlayerClick={(id) => setConfirmedTarget(id)}
          highlightColor="red"
        />
      </motion.div>
    );
  }

  return null;
}
