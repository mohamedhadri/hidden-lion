'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { PlayerPrivateState, Role, Party } from '@/engine/types';
import { ROLE_NAMES, PARTY_NAMES } from '@/lib/constants';
import { getRoleImage, getPartyEmblem } from '@/lib/assets';
import { Button } from '@/components/ui/Button';
import { NIGHT_PHASE_TIMINGS } from '@/lib/constants';

interface NightPhaseProps {
  privateState: PlayerPrivateState | null;
  playerName: string;
  onContinue: () => void;
}

type NightStep = 'dark' | 'reveal' | 'allies' | 'ready';

/**
 * NightPhase — cinematic identity reveal at the start of the game.
 */
export function NightPhase({ privateState, playerName, onContinue }: NightPhaseProps) {
  const [step, setStep] = useState<NightStep>('dark');

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];
    timers.push(setTimeout(() => setStep('reveal'), NIGHT_PHASE_TIMINGS.darkToReveal));
    timers.push(setTimeout(() => setStep('allies'), NIGHT_PHASE_TIMINGS.revealToAllies));
    timers.push(setTimeout(() => setStep('ready'), NIGHT_PHASE_TIMINGS.alliesToReady));
    return () => timers.forEach(clearTimeout);
  }, []);

  if (!privateState) return null;

  const isLion = privateState.role === Role.HIDDEN_LION;
  const isLoyalist = privateState.role === Role.LOYALIST;
  const isRevolution = privateState.party === Party.REVOLUTION;

  return (
    <main className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-6 overflow-hidden">
      {/* Background stars effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{ opacity: [0, 0.6, 0] }}
            transition={{
              repeat: Infinity,
              duration: 2 + Math.random() * 3,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1: Darkness */}
        {step === 'dark' && (
          <motion.div
            key="dark"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <motion.p
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="text-3xl text-gold-accent font-bold"
            >
              الجميع يغلق عينيه...
            </motion.p>
            <p className="text-text-light/30 text-sm mt-4">الليل يخيّم على دمشق</p>
          </motion.div>
        )}

        {/* Step 2: Identity reveal */}
        {step === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, type: 'spring', stiffness: 100 }}
            className="text-center space-y-6"
          >
            <p className="text-text-light/40 text-lg">
              مرحباً، <span className="text-gold-accent">{playerName}</span>
            </p>

            {/* Identity card */}
            <motion.div
              initial={{ boxShadow: '0 0 0px transparent' }}
              animate={{
                boxShadow: isRevolution
                  ? '0 0 40px rgba(26, 122, 92, 0.4)'
                  : '0 0 40px rgba(139, 58, 58, 0.4)',
              }}
              className={`mx-auto max-w-xs p-8 rounded-2xl border-2
                ${isRevolution
                  ? 'border-revolution-primary bg-gradient-to-b from-revolution-primary/20 to-revolution-dark/30'
                  : 'border-regime-primary bg-gradient-to-b from-regime-primary/20 to-regime-dark/30'
                }`}
            >
              {/* Role character image */}
              <div className="mb-4 flex justify-center">
                <div className="w-32 h-32 rounded-xl overflow-hidden border-2 border-white/10">
                  <Image
                    src={getRoleImage(privateState.role)}
                    alt={ROLE_NAMES[privateState.role]}
                    width={128}
                    height={128}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Role name */}
              <h2 className="text-3xl font-black mb-2">
                {ROLE_NAMES[privateState.role]}
              </h2>

              {/* Party */}
              <p className={`text-lg font-bold
                ${isRevolution ? 'text-revolution-accent' : 'text-regime-accent'}`}
              >
                فريق {PARTY_NAMES[privateState.party]}
              </p>

              {/* Special message for Hidden Lion */}
              {isLion && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 text-sm text-gold-accent/70 border-t border-white/10 pt-3"
                >
                  أنت القائد المختفي. ابقَ مخفياً واكسب ثقة الجميع.
                </motion.p>
              )}

              {isLoyalist && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 text-sm text-regime-accent/70 border-t border-white/10 pt-3"
                >
                  ساعد الأسد الخفي في الوصول للسلطة.
                </motion.p>
              )}

              {isRevolution && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 text-sm text-revolution-accent/70 border-t border-white/10 pt-3"
                >
                  احمِ الثورة واكشف الأسد الخفي.
                </motion.p>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* Step 3: Allies */}
        {step === 'allies' && (
          <motion.div
            key="allies"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center space-y-6"
          >
            {privateState.allies.length > 0 ? (
              <>
                <p className="text-lg text-text-light/60">
                  {isLion ? 'حلفاؤك الموالون:' : 'حلفاؤك في الفريق:'}
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  {privateState.allies.map((name, i) => (
                    <motion.div
                      key={name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.3 }}
                      className="py-2 px-5 rounded-xl bg-regime-primary/20 border border-regime-primary/40
                                 text-regime-accent font-bold text-lg"
                    >
                      {name}
                    </motion.div>
                  ))}
                </div>
                <p className="text-xs text-text-light/30">احفظ هذه المعلومة جيداً</p>
              </>
            ) : (
              <>
                <p className="text-lg text-text-light/60">
                  أنت لا تعرف حلفاءك بالتحديد.
                </p>
                <p className="text-sm text-text-light/30">
                  عليك أن تكتشف من يقف معك بالملاحظة والذكاء.
                </p>
              </>
            )}
          </motion.div>
        )}

        {/* Step 4: Ready */}
        {step === 'ready' && (
          <motion.div
            key="ready"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center space-y-6"
          >
            <motion.p
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-2xl text-gold-accent font-bold"
            >
              الجميع يفتح عينيه
            </motion.p>
            <p className="text-text-light/40">تبدأ الجولة الأولى</p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Button variant="gold" size="lg" onClick={onContinue}>
                ابدأ اللعب
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
