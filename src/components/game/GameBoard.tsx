"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface GameBoardProps {
  greenEnacted: number;
  redEnacted: number;
  electionTracker: number;
  drawPileCount: number;
  vetoUnlocked: boolean;
}

/**
 * GameBoard — displays the two policy tracks and election tracker.
 */
export function GameBoard({ greenEnacted, redEnacted, electionTracker, drawPileCount, vetoUnlocked }: GameBoardProps) {
  return (
    <div className="w-full space-y-3">
      {/* Revolution Track — مطالب شعبية */}
      <div className="bg-revolution-dark/30 rounded-xl p-3 border border-revolution-primary/30">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full overflow-hidden">
              <Image
                src="/images/emblems/revolution-dove.png"
                alt="ثورة"
                width={20}
                height={20}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-xs font-bold text-revolution-accent">مطالب شعبية</span>
          </div>
          <span className="text-xs text-revolution-accent/50">5 للفوز</span>
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={`green-${i}`}
              initial={false}
              animate={
                i < greenEnacted
                  ? {
                      scale: [1, 1.2, 1],
                      backgroundColor: "rgba(26, 122, 92, 0.8)",
                    }
                  : {}
              }
              className={`flex-1 h-12 rounded-lg border-2 flex items-center justify-center
                ${i < greenEnacted ? "border-revolution-accent bg-revolution-primary/80 glow-green" : "border-revolution-primary/20 bg-revolution-primary/5"}`}>
              {i < greenEnacted && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="w-7 h-7 rounded-full overflow-hidden">
                  <Image
                    src="/images/emblems/revolution-dove.png"
                    alt="✓"
                    width={28}
                    height={28}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Election Tracker + Draw Pile */}
      <div className="flex items-center justify-between px-2">
        {/* Draw pile counter */}
        <div className="flex items-center gap-1 text-xs text-text-light/30">
          <span role="img" aria-label="كومة السحب">🃏</span>
          <span>{drawPileCount}</span>
        </div>

        {/* Election failure tracker */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gold-accent/60">مؤشر الفوضى</span>
          <div className="flex gap-1.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <motion.div
                key={`tracker-${i}`}
                animate={
                  i < electionTracker
                    ? {
                        scale: [1, 1.3, 1],
                        boxShadow: "0 0 12px rgba(212, 168, 67, 0.5)",
                      }
                    : {}
                }
                className={`w-5 h-5 rounded-full border-2 transition-all
                  ${i < electionTracker ? "border-gold-accent bg-gold-accent" : "border-gold-accent/20 bg-transparent"}`}
              />
            ))}
          </div>
          {electionTracker >= 2 && (
            <motion.span
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="text-xs text-regime-accent">
              ⚠️
            </motion.span>
          )}
        </div>

        {/* Veto status */}
        <div className="text-xs">{vetoUnlocked ? <span className="text-gold-accent">🛡️ النقض مفعّل</span> : <span className="text-text-light/20">🔒 النقض</span>}</div>
      </div>

      {/* Regime Track — إجراءات قمعية */}
      <div className="bg-regime-dark/30 rounded-xl p-3 border border-regime-primary/30">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full overflow-hidden">
              <Image
                src="/images/emblems/regime-skull.png"
                alt="نظام"
                width={20}
                height={20}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-xs font-bold text-regime-accent">إجراءات قمعية</span>
          </div>
          <span className="text-xs text-regime-accent/50">6 لفوز النظام</span>
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 6 }).map((_, i) => {
            // Show power icons on slots 3-5 (index 2-4)
            const powerIcons: Record<number, { icon: string; label: string }> = {
              2: { icon: "🔍", label: "التحقق من الولاء" },
              3: { icon: "⚔️", label: "الاعتقال" },
              4: { icon: "⚔️🛡️", label: "الاعتقال + حق النقض" },
            };

            return (
              <motion.div
                key={`red-${i}`}
                initial={false}
                animate={
                  i < redEnacted
                    ? {
                        scale: [1, 1.2, 1],
                      }
                    : {}
                }
                className={`flex-1 h-12 rounded-lg border-2 flex flex-col items-center justify-center relative
                  ${i < redEnacted ? "border-regime-accent bg-regime-primary/80 glow-red" : "border-regime-primary/20 bg-regime-primary/5"}`}>
                {i < redEnacted ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-7 h-7 rounded-full overflow-hidden">
                    <Image
                      src="/images/emblems/regime-skull.png"
                      alt="✗"
                      width={28}
                      height={28}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                ) : powerIcons[i] ? (
                  <span className="text-[10px] opacity-30" role="img" aria-label={powerIcons[i].label}>{powerIcons[i].icon}</span>
                ) : null}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
