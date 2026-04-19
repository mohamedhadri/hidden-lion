'use client';

import { motion } from 'framer-motion';
import { VoteCard } from '@/components/ui/Card';

interface VotingPanelProps {
  candidateName: string;
  presidentName: string;
  hasVoted: boolean;
  onVote: (vote: 'approve' | 'disapprove') => void;
}

/**
 * VotingPanel — approve/disapprove voting UI shown to each player.
 */
export function VotingPanel({ candidateName, presidentName, hasVoted, onVote }: VotingPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full text-center space-y-6"
    >
      {/* Election info */}
      <div className="space-y-2">
        <p className="text-text-light/50 text-sm">التصويت على الحكومة</p>
        <div className="flex items-center justify-center gap-4 text-lg">
          <div className="text-center">
            <p className="text-xs text-gold-accent/60">الرئيس</p>
            <p className="font-bold text-gold-accent"><span role="img" aria-label="الرئيس">👑</span> {presidentName}</p>
          </div>
          <span className="text-text-light/20">+</span>
          <div className="text-center">
            <p className="text-xs text-revolution-accent/60">رئيس المجلس</p>
            <p className="font-bold text-revolution-accent"><span role="img" aria-label="رئيس المجلس">⚖️</span> {candidateName}</p>
          </div>
        </div>
      </div>

      {/* Vote cards */}
      {!hasVoted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex gap-6 justify-center"
        >
          <VoteCard
            vote="approve"
            size="lg"
            onClick={() => onVote('approve')}
          />
          <VoteCard
            vote="disapprove"
            size="lg"
            onClick={() => onVote('disapprove')}
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-8"
        >
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-text-light/40 text-lg"
          >
            بانتظار تصويت الآخرين...
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
