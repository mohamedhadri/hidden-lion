'use client';

import { useState } from 'react';
import { ExecutivePower, PublicPlayer, Party, CardType } from '@/engine/types';
import { PlayerCircle } from './PlayerCircle';
import { PolicyCard } from './PolicyCard';
import { AffiliationCard } from './AffiliationCard';
import { HiddenEye, ChamberIcon, ScrollIcon, TargetIcon } from '@/components/art/Icons';
import { useSound } from '@/hooks/useSound';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/fmt';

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

type Meta = {
  title: string;
  desc: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
  iconColor: string;
};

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
  const [target, setTarget] = useState<string | null>(null);
  const [peekRevealed, setPeekRevealed] = useState(false);
  const { play } = useSound();
  const { t } = useI18n();

  const META: Record<string, Meta> = {
    [ExecutivePower.INVESTIGATE]: {
      title: t.executive.investigateTitle,
      desc: t.executive.investigateDesc,
      Icon: HiddenEye,
      iconColor: 'var(--gold)',
    },
    [ExecutivePower.SPECIAL_ELECTION]: {
      title: t.executive.specialTitle,
      desc: t.executive.specialDesc,
      Icon: ChamberIcon,
      iconColor: 'var(--gold)',
    },
    [ExecutivePower.POLICY_PEEK]: {
      title: t.executive.peekTitle,
      desc: t.executive.peekDesc,
      Icon: ScrollIcon,
      iconColor: 'var(--gold)',
    },
    [ExecutivePower.EXECUTION]: {
      title: t.executive.executeTitle,
      desc: t.executive.executeDesc,
      Icon: TargetIcon,
      iconColor: 'var(--regime)',
    },
  };

  const meta = META[power];
  const presidentName = players.find((p) => p.id === presidentId)?.name ?? '';

  if (!meta) return null;

  // Waiting view — non-president players watch the president act.
  if (!isPresident) {
    // The dictionary sentence embeds the name ('الرئيس {name} يمارس صلاحياته...');
    // split around it so the name keeps its highlighted span.
    const [actingPre, actingPost] = t.executive.presidentActing.split('{name}');
    return (
      <div style={{ textAlign: 'center', padding: 'clamp(24px, 8vw, 48px) var(--pad-screen)' }}>
        <div className="eyebrow">{t.executive.eyebrow}</div>
        <div
          className="h-display"
          style={{ fontSize: 'var(--fs-display-md)', fontWeight: 800, marginTop: 10 }}
        >
          {meta.title}
        </div>
        <div
          className="pulse-glow"
          style={{ color: 'var(--text-muted)', marginTop: 18, fontSize: 16 }}
        >
          {actingPre}<span style={{ color: 'var(--gold-bright)' }}>{presidentName}</span>{actingPost}
        </div>
      </div>
    );
  }

  const Icon = meta.Icon;

  const Header = (
    <div style={{ textAlign: 'center', marginBottom: 24 }}>
      <div className="eyebrow">{t.executive.eyebrow}</div>
      <div
        className="h-display"
        style={{ fontSize: 'var(--fs-display-lg)', fontWeight: 800, marginTop: 8 }}
      >
        {meta.title}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', margin: '14px 0' }}>
        <Icon size={56} color={meta.iconColor} />
      </div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 15,
          color: 'var(--text-muted)',
          maxWidth: 'min(560px, 100%)',
          margin: '0 auto',
          lineHeight: 1.7,
        }}
      >
        {meta.desc}
      </div>
    </div>
  );

  // INVESTIGATE — show reveal UI if we have a result.
  if (power === ExecutivePower.INVESTIGATE && investigationResult !== undefined && investigationResult !== null) {
    return (
      <div
        className="fade-up"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          padding: 'clamp(16px, 4vw, 24px) var(--pad-screen)',
        }}
      >
        <div className="eyebrow">{t.executive.resultEyebrow}</div>
        <AffiliationCard party={investigationResult} size="md" />
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 13,
            color: 'var(--text-muted)',
            maxWidth: 'min(480px, 100%)',
            textAlign: 'center',
            lineHeight: 1.7,
          }}
        >
          {t.executive.investigationHint}
        </div>
      </div>
    );
  }

  // POLICY PEEK — reveal the next 3 cards.
  if (power === ExecutivePower.POLICY_PEEK) {
    if (policyPeekCards && policyPeekCards.length > 0) {
      return (
        <div className="fade-up" style={{ padding: 'clamp(16px, 4vw, 24px) var(--pad-screen)' }}>
          {Header}
          <div
            style={{
              display: 'flex',
              gap: 'clamp(8px, 2vw, 12px)',
              justifyContent: 'center',
              flexWrap: 'wrap',
              width: '100%',
              maxWidth: 700,
              margin: '0 auto',
            }}
          >
            {policyPeekCards.map((c, i) => (
              <div key={i} style={{ position: 'relative', flexShrink: 0 }}>
                <div
                  style={{
                    position: 'absolute',
                    top: -20,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontFamily: 'var(--font-body)',
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    zIndex: 2,
                  }}
                >
                  #{i + 1}
                </div>
                <PolicyCard type={c} size="md" perRow={policyPeekCards.length} />
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="fade-up" style={{ padding: 'clamp(16px, 4vw, 24px) var(--pad-screen)', textAlign: 'center' }}>
        {Header}
        {!peekRevealed ? (
          <button
            className="btn btn-primary"
            onClick={() => {
              setPeekRevealed(true);
              onPolicyPeek?.();
            }}
          >
            {t.executive.peekBtn}
          </button>
        ) : (
          <div className="pulse-glow" style={{ color: 'var(--text-muted)' }}>
            {t.executive.peekLoading}
          </div>
        )}
      </div>
    );
  }

  // Target-picker flows (INVESTIGATE / SPECIAL_ELECTION / EXECUTION)
  const eligible = players
    .filter((p) => p.isAlive && p.id !== myPlayerId)
    .map((p) => p.id);

  const isExecute = power === ExecutivePower.EXECUTION;
  const pickHint = isExecute
    ? t.executive.hintExecute
    : power === ExecutivePower.INVESTIGATE
      ? t.executive.hintInvestigate
      : t.executive.hintSpecial;

  return (
    <div style={{ padding: 'clamp(16px, 4vw, 24px) var(--pad-screen)' }}>
      {Header}
      <PlayerCircle
        players={players}
        presidentId={presidentId}
        councilCandidateId={null}
        myPlayerId={myPlayerId}
        selectablePlayers={eligible}
        onPlayerClick={(id) => setTarget(id)}
        hint={pickHint}
      />
      <div style={{ textAlign: 'center', marginTop: 24 }}>
        <button
          className={isExecute ? 'btn btn-regime' : 'btn btn-primary'}
          disabled={!target}
          onClick={() => {
            if (!target) return;
            if (power === ExecutivePower.INVESTIGATE) onInvestigate?.(target);
            else if (power === ExecutivePower.SPECIAL_ELECTION) onSpecialElection?.(target);
            else if (power === ExecutivePower.EXECUTION) {
              play('execution-drum');
              onExecution?.(target);
            }
          }}
        >
          {target
            ? isExecute
              ? fmt(t.executive.executeTarget, { name: players.find((p) => p.id === target)?.name ?? '' })
              : fmt(t.executive.chooseTarget, { name: players.find((p) => p.id === target)?.name ?? '' })
            : t.executive.chooseDefault}
        </button>
      </div>
    </div>
  );
}
