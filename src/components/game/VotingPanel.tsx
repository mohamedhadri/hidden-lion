'use client';

import { useState } from 'react';
import { BallotCard } from './BallotCard';
import { useSound } from '@/hooks/useSound';
import { useI18n } from '@/i18n/client';

interface VotingPanelProps {
  candidateName: string;
  presidentName: string;
  hasVoted: boolean;
  onVote: (vote: 'approve' | 'disapprove') => void;
}

/**
 * VotingPanel — approve/disapprove ballot cards.
 */
export function VotingPanel({ candidateName, presidentName, hasVoted, onVote }: VotingPanelProps) {
  const [chose, setChose] = useState<'approve' | 'disapprove' | null>(null);
  const { play } = useSound();
  const { t } = useI18n();

  return (
    <div
      className="fade-up"
      style={{
        width: '100%',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        alignItems: 'center',
      }}
    >
      <div className="eyebrow">{t.voting.eyebrow}</div>

      <div
        className="surface"
        style={{
          padding: 'var(--pad-card)',
          display: 'flex',
          gap: 'clamp(14px, 4vw, 30px)',
          fontFamily: 'var(--font-body)',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--gold)', letterSpacing: 'var(--ls-caps)' }}>{t.voting.president}</div>
          <div style={{ fontWeight: 700, color: 'var(--gold-bright)', marginTop: 4 }}>{presidentName}</div>
        </div>
        <div>
          <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--regime-soft)', letterSpacing: 'var(--ls-caps)' }}>{t.voting.council}</div>
          <div style={{ fontWeight: 700, color: 'var(--text)', marginTop: 4 }}>{candidateName}</div>
        </div>
      </div>

      {!hasVoted ? (
        <>
          <div style={{ display: 'flex', gap: 'clamp(10px, 3vw, 20px)', flexWrap: 'wrap', justifyContent: 'center' }}>
            <BallotCard
              vote="approve"
              size="md"
              selected={chose === 'approve'}
              onClick={() => setChose('approve')}
              perRow={2}
            />
            <BallotCard
              vote="disapprove"
              size="md"
              selected={chose === 'disapprove'}
              onClick={() => setChose('disapprove')}
              perRow={2}
            />
          </div>
          <button
            className="btn btn-primary"
            disabled={!chose}
            onClick={() => {
              if (!chose) return;
              play('vote-stamp');
              onVote(chose);
            }}
            style={{ marginTop: 8 }}
          >
            {t.voting.submit}
          </button>
        </>
      ) : (
        <div
          className="pulse-glow"
          style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-lg)', padding: '32px 0' }}
        >
          {t.voting.waiting}
        </div>
      )}
    </div>
  );
}
