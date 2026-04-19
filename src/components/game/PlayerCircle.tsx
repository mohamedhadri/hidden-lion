'use client';

import { motion } from 'framer-motion';
import { PublicPlayer } from '@/engine/types';

interface PlayerCircleProps {
  players: PublicPlayer[];
  presidentId: string;
  councilCandidateId: string | null;
  myPlayerId: string;
  votes?: Record<string, 'approve' | 'disapprove'> | null;
  showVotes?: boolean;
  onPlayerClick?: (playerId: string) => void;
  selectablePlayers?: string[];
  highlightColor?: 'green' | 'red' | 'gold';
}

/**
 * PlayerCircle — displays all players in a grid with role indicators.
 */
export function PlayerCircle({
  players,
  presidentId,
  councilCandidateId,
  myPlayerId,
  votes,
  showVotes = false,
  onPlayerClick,
  selectablePlayers,
  highlightColor = 'gold',
}: PlayerCircleProps) {
  const highlightColors = {
    green: 'border-revolution-accent bg-revolution-primary/20 hover:bg-revolution-primary/30',
    red: 'border-regime-accent bg-regime-primary/20 hover:bg-regime-primary/30',
    gold: 'border-gold-accent bg-gold-accent/10 hover:bg-gold-accent/20',
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 w-full">
      {players.map((player, i) => {
        const isPresident = player.id === presidentId;
        const isCouncil = player.id === councilCandidateId;
        const isMe = player.id === myPlayerId;
        const isSelectable = selectablePlayers?.includes(player.id);
        const vote = showVotes && votes ? votes[player.id] : undefined;

        return (
          <motion.button
            key={player.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={isSelectable ? () => onPlayerClick?.(player.id) : undefined}
            disabled={!isSelectable}
            className={`relative py-3 px-3 rounded-xl text-sm flex items-center gap-2
                        transition-all duration-200
              ${!player.isAlive
                ? 'opacity-25 bg-white/3 border border-white/5'
                : isSelectable
                  ? `border-2 ${highlightColors[highlightColor]} cursor-pointer`
                  : isPresident
                    ? 'border border-gold-accent/50 bg-gold-accent/10'
                    : isCouncil
                      ? 'border border-revolution-primary/50 bg-revolution-primary/10'
                      : 'border border-white/8 bg-white/5'
              }`}
          >
            {/* Role badge */}
            <div className="flex-shrink-0">
              {isPresident && <span className="text-lg" role="img" aria-label="الرئيس" title="الرئيس">👑</span>}
              {isCouncil && !isPresident && <span className="text-lg" role="img" aria-label="رئيس المجلس" title="رئيس المجلس">⚖️</span>}
              {!isPresident && !isCouncil && player.isAlive && (
                <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs text-text-light/40">
                  {i + 1}
                </span>
              )}
              {!player.isAlive && <span className="text-lg" role="img" aria-label="معتقل">💀</span>}
            </div>

            {/* Name */}
            <span className={`truncate ${isMe ? 'text-gold-accent font-bold' : ''} ${!player.isAlive ? 'line-through' : ''}`}>
              {player.name}
              {isMe && ' (أنت)'}
            </span>

            {/* Vote indicator */}
            {vote && (
              <motion.span
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                  ${vote === 'approve'
                    ? 'bg-revolution-primary text-white'
                    : 'bg-regime-primary text-white'
                  }`}
              >
                {vote === 'approve' ? '✓' : '✗'}
              </motion.span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
