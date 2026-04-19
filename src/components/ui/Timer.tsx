'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';
import { TIMER_URGENCY_THRESHOLD } from '@/lib/constants';

interface TimerProps {
  seconds: number;
  onComplete?: () => void;
  autoStart?: boolean;
  label?: string;
  urgencyThreshold?: number;
  className?: string;
}

/**
 * Timer — configurable countdown timer for discussion phases.
 */
export function Timer({
  seconds,
  onComplete,
  autoStart = true,
  label,
  urgencyThreshold = TIMER_URGENCY_THRESHOLD,
  className = '',
}: TimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(autoStart);

  useEffect(() => {
    if (!running || remaining <= 0) return;

    const interval = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          setRunning(false);
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [running, remaining, onComplete]);

  const formatTime = useCallback((s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  }, []);

  const progress = remaining / seconds;
  const isUrgent = remaining <= urgencyThreshold;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {label && <span className="text-xs text-text-light/40">{label}</span>}

      {/* Circular progress */}
      <div className="relative w-10 h-10">
        <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2" />
          <motion.circle
            cx="18" cy="18" r="15.5" fill="none"
            stroke={isUrgent ? 'var(--color-regime-accent)' : 'var(--color-gold-accent)'}
            strokeWidth="2"
            strokeDasharray={`${progress * 97.5} 97.5`}
            strokeLinecap="round"
          />
        </svg>
        <span className={`absolute inset-0 flex items-center justify-center text-xs font-bold
          ${isUrgent ? 'text-regime-accent' : 'text-gold-accent'}`}>
          {formatTime(remaining)}
        </span>
      </div>

      {!running && remaining > 0 && (
        <Button variant="ghost" size="sm" onClick={() => setRunning(true)}>
          ابدأ
        </Button>
      )}
    </div>
  );
}
