'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useLocalGame, LocalSeat } from '@/hooks/useLocalGame';
import { GamePhase, Role } from '@/engine/types';
import { GameBoard } from '@/components/game/GameBoard';
import { PlayerCircle } from '@/components/game/PlayerCircle';
import { NightPhase } from '@/components/game/NightPhase';
import { VotingPanel } from '@/components/game/VotingPanel';
import { PresidentLegislativeView, CouncilLegislativeView, WaitingForLegislative } from '@/components/game/LegislativeView';
import { ExecutiveAction } from '@/components/game/ExecutiveAction';
import { GameOverScreen } from '@/components/game/GameOverScreen';
import { PassDeviceScreen } from '@/components/game/PassDeviceScreen';
import { useSound } from '@/hooks/useSound';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/fmt';
import { recordGame } from '@/lib/stats';

/** Read seats from sessionStorage; legacy 'localPlayers' becomes all-human seats. */
function readStoredSeats(): LocalSeat[] | null {
  const seats = sessionStorage.getItem('localSeats');
  if (seats) return JSON.parse(seats) as LocalSeat[];
  const legacy = sessionStorage.getItem('localPlayers');
  if (legacy) return (JSON.parse(legacy) as string[]).map((name) => ({ name, isBot: false }));
  return null;
}

/**
 * Local pass-and-play game page.
 * Uses the GameEngine directly in the browser — no networking.
 * Bot seats act automatically via the hook's driver loop; the device is
 * only ever passed between human players.
 */
export default function LocalPlayPage() {
  const router = useRouter();
  const { t, href } = useI18n();
  const game = useLocalGame();
  const { play, stop } = useSound();
  const initializedRef = useRef(false);

  // Night phase: track which HUMAN players have seen their identity
  const [nightPlayerIndex, setNightPlayerIndex] = useState(0);
  const [nightRevealed, setNightRevealed] = useState(false);

  // Record each finished game once into device-local stats.
  const recordedRef = useRef(false);
  useEffect(() => {
    const state = game.gameState;
    if (!state || state.phase !== GamePhase.GAME_OVER || !state.winner || !state.winReason) return;
    if (recordedRef.current) return;
    recordedRef.current = true;
    const roles = game.getAllRoles();
    const lionId = Object.keys(roles).find(id => roles[id] === Role.HIDDEN_LION);
    recordGame({
      players: state.playerCount,
      winner: state.winner,
      reason: state.winReason,
      lionName: state.players.find(p => p.id === lionId)?.name,
    });
  }, [game]);

  // Initialize game from sessionStorage
  useEffect(() => {
    if (initializedRef.current) return;
    const seats = readStoredSeats();
    if (!seats) {
      router.push(href('/local'));
      return;
    }
    game.startGame(seats);
    initializedRef.current = true;
  }, [router, game, href]);

  // Scroll to top when the phase changes so the new UI is fully visible on mobile.
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [game.gameState?.phase, game.currentPlayerId, game.showPassScreen]);

  // Night ambience plays only during the night phase.
  useEffect(() => {
    if (game.gameState?.phase === GamePhase.NIGHT) {
      play('night-ambience');
    } else {
      stop('night-ambience');
    }
    return () => stop('night-ambience');
  }, [game.gameState?.phase, play, stop]);

  // Guard against accidental mid-game reload on mobile (mis-swipe).
  useEffect(() => {
    const phase = game.gameState?.phase;
    const active = phase && phase !== GamePhase.LOBBY && phase !== GamePhase.GAME_OVER;
    if (!active) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [game.gameState?.phase]);

  const gs = game.gameState;
  if (!gs) return null;

  const president = gs.players.find(p => p.id === gs.presidentId);
  const candidate = gs.players.find(p => p.id === gs.councilCandidateId);
  const isPresident = game.currentPlayerId === gs.presidentId;
  const isCouncil = game.currentPlayerId === gs.councilCandidateId;

  // --- PASS DEVICE SCREEN ---
  if (game.showPassScreen) {
    const nextPlayer = gs.players.find(p => p.id === game.currentPlayerId);
    return (
      <PassDeviceScreen
        nextPlayerName={nextPlayer?.name || ''}
        onReady={() => game.switchToPlayer(game.currentPlayerId)}
      />
    );
  }

  // --- NIGHT PHASE (sequential peek, humans only — bots don't need to look) ---
  if (gs.phase === GamePhase.NIGHT) {
    const humanPlayers = gs.players.filter(p => !game.isBot(p.id));
    const currentNightPlayer = humanPlayers[nightPlayerIndex];
    if (!currentNightPlayer) return null;

    if (!nightRevealed) {
      // Show pass device screen for this player
      return (
        <PassDeviceScreen
          nextPlayerName={currentNightPlayer.name}
          onReady={() => {
            game.switchToPlayer(currentNightPlayer.id);
            setNightRevealed(true);
          }}
        />
      );
    }

    // Show identity to current player
    return (
      <NightPhase
        privateState={game.privateState}
        playerName={currentNightPlayer.name}
        onContinue={() => {
          if (nightPlayerIndex < humanPlayers.length - 1) {
            // Move to next human player
            setNightPlayerIndex(nightPlayerIndex + 1);
            setNightRevealed(false);
          } else {
            // All humans have seen their identity — start the game
            game.finishNight();
            setNightPlayerIndex(0);
            setNightRevealed(false);
          }
        }}
      />
    );
  }

  // --- GAME OVER ---
  if (gs.phase === GamePhase.GAME_OVER && gs.winner && gs.winReason) {
    return (
      <GameOverScreen
        winner={gs.winner}
        reason={gs.winReason}
        allRoles={game.getAllRoles()}
        players={gs.players}
        onPlayAgain={() => {
          const seats = readStoredSeats();
          if (!seats) {
            router.push(href('/local'));
            return;
          }
          // Same players, fresh shuffle of roles, deck, and presidency.
          game.startGame(seats);
          recordedRef.current = false;
          setNightPlayerIndex(0);
          setNightRevealed(false);
        }}
        onExit={() => router.push(href('/'))}
      />
    );
  }

  // --- ELECTION VOTING (sequential in local mode) ---
  // The engine is the source of truth for who still has to vote; the page
  // walks the pending HUMAN voters in seat order while bot votes land
  // automatically through the driver loop.
  if (gs.phase === GamePhase.ELECTION_VOTING) {
    const pendingHumanIds = game.getPendingVoterIds().filter(id => !game.isBot(id));
    const votingPlayer = gs.players.find(p => p.id === pendingHumanIds[0]);

    // All humans voted — bots are still casting theirs.
    if (!votingPlayer) {
      return (
        <main className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="eyebrow">{t.voting.eyebrow}</div>
          <div
            className="h-display pulse-glow"
            style={{ fontSize: 24, marginTop: 14, color: 'var(--text-muted)' }}
          >
            {t.play.robotsVoting}
          </div>
        </main>
      );
    }

    // Check if this player needs to pass device first
    if (game.currentPlayerId !== votingPlayer.id) {
      return (
        <PassDeviceScreen
          nextPlayerName={votingPlayer.name}
          onReady={() => game.switchToPlayer(votingPlayer.id)}
        />
      );
    }

    return (
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md mx-auto">
          <p className="text-center text-sm text-text-light/40 mb-2">
            {t.play.votingPrefix} <span className="text-gold-accent">{votingPlayer.name}</span>
          </p>
          <VotingPanel
            candidateName={candidate?.name || ''}
            presidentName={president?.name || ''}
            hasVoted={false}
            onVote={(vote) => {
              game.castVote(vote);
            }}
          />
        </div>
      </main>
    );
  }

  // --- MAIN GAME VIEW (local) ---
  // For nomination, legislative, executive — pass to relevant player
  const activePlayerId = gs.phase === GamePhase.ELECTION_NOMINATION ? gs.presidentId
    : gs.phase === GamePhase.LEGISLATIVE_PRESIDENT ? gs.presidentId
    : gs.phase === GamePhase.LEGISLATIVE_COUNCIL ? gs.councilCandidateId
    : gs.phase === GamePhase.EXECUTIVE_ACTION ? gs.presidentId
    : gs.phase === GamePhase.VETO ? gs.presidentId
    : game.currentPlayerId;

  const activeIsBot = !!activePlayerId && game.isBot(activePlayerId);

  // Only pass the device to humans; bot turns play out on the shared board.
  if (activePlayerId && !activeIsBot && game.currentPlayerId !== activePlayerId) {
    const activePlayer = gs.players.find(p => p.id === activePlayerId);
    return (
      <PassDeviceScreen
        nextPlayerName={activePlayer?.name || ''}
        onReady={() => game.switchToPlayer(activePlayerId)}
      />
    );
  }

  const activeBotName = activeIsBot ? gs.players.find(p => p.id === activePlayerId)?.name : null;

  return (
    <main
      className="flex-1 flex flex-col max-w-2xl mx-auto w-full"
      style={{
        padding: 'var(--pad-screen)',
        paddingBottom: 'max(var(--pad-screen), env(safe-area-inset-bottom))',
      }}
    >
      {/* Local mode indicator */}
      <div className="text-center mb-2">
        <span className="text-xs bg-gold-accent/10 text-gold-accent px-3 py-1 rounded-full">
          {fmt(t.play.turnIndicator, { name: gs.players.find(p => p.id === game.currentPlayerId)?.name || '' })}
        </span>
      </div>

      {/* Game Board */}
      <GameBoard
        greenEnacted={gs.greenEnacted}
        redEnacted={gs.redEnacted}
        electionTracker={gs.electionTracker}
        drawPileCount={gs.drawPileCount}
        vetoUnlocked={gs.vetoUnlocked}
        playerCount={gs.playerCount}
      />

      {/* Phase banner */}
      <div className="text-center my-3 py-2 px-4 rounded-lg bg-white/5">
        <p className="text-sm font-bold text-gold-accent">{t.game.phases[gs.phase]}</p>
        {president && (
          <p className="text-sm text-text-light/40">
            {t.play.presidentLabel} <span className="text-gold-accent">👑 {president.name}</span>
            {candidate && <> | {t.play.councilLabel} <span className="text-revolution-accent">⚖️ {candidate.name}</span></>}
          </p>
        )}
      </div>

      {/* Bot turn indicator */}
      {activeBotName && (
        <div className="text-center my-3 py-3 px-4 rounded-lg bg-white/5">
          <p className="pulse-glow" style={{ fontSize: 16, color: 'var(--text-muted)', margin: 0 }}>
            {fmt(t.play.botThinking, { name: activeBotName })}
          </p>
        </div>
      )}

      {/* Phase UI */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {/* NOMINATION */}
        {gs.phase === GamePhase.ELECTION_NOMINATION && isPresident && (
          <div className="w-full space-y-4 text-center">
            <p className="text-xl font-bold">{t.play.nominationHeading}</p>
            <PlayerCircle
              players={gs.players}
              presidentId={gs.presidentId}
              councilCandidateId={null}
              myPlayerId={game.currentPlayerId}
              selectablePlayers={gs.players
                .filter(p => p.isAlive && p.id !== game.currentPlayerId && p.id !== gs.prevCouncilId
                  && (gs.playerCount <= 5 || p.id !== gs.prevPresidentId))
                .map(p => p.id)}
              onPlayerClick={(id) => game.nominateCouncil(id)}
              hint={t.play.nominationHint}
            />
          </div>
        )}

        {/* LEGISLATIVE - PRESIDENT */}
        {gs.phase === GamePhase.LEGISLATIVE_PRESIDENT && isPresident && game.presidentCards.length > 0 && (
          <PresidentLegislativeView
            cards={game.presidentCards}
            onDiscard={(idx) => game.presidentDiscard(idx)}
          />
        )}

        {/* LEGISLATIVE - COUNCIL */}
        {gs.phase === GamePhase.LEGISLATIVE_COUNCIL && isCouncil && game.councilCards.length > 0 && (
          <CouncilLegislativeView
            cards={game.councilCards}
            vetoUnlocked={gs.vetoUnlocked}
            onDiscard={(idx) => game.councilDiscard(idx)}
            onVeto={() => game.proposeVeto()}
          />
        )}

        {/* EXECUTIVE ACTION */}
        {gs.phase === GamePhase.EXECUTIVE_ACTION && isPresident && (
          <ExecutiveAction
            power={gs.currentExecutivePower}
            players={gs.players}
            myPlayerId={game.currentPlayerId}
            presidentId={gs.presidentId}
            isPresident={true}
            onInvestigate={(id) => game.investigatePlayer(id)}
            onSpecialElection={(id) => game.specialElectionPick(id)}
            onPolicyPeek={() => game.policyPeek()}
            onExecution={(id) => game.executePlayer(id)}
            investigationResult={game.investigationResult}
            policyPeekCards={game.policyPeekCards}
          />
        )}

        {/* VETO */}
        {gs.phase === GamePhase.VETO && isPresident && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="w-full space-y-6 text-center">
            <div className="text-4xl">🛡️</div>
            <p className="text-xl font-bold text-gold-accent">{t.play.vetoTitle}</p>
            <p className="text-text-light/40">{t.play.vetoSubtitle}</p>
            <div className="flex gap-4 justify-center">
              <button onClick={() => game.respondVeto(true)}
                className="py-3 px-6 rounded-xl bg-revolution-primary hover:bg-revolution-accent font-bold transition cursor-pointer">
                {t.play.vetoApprove}
              </button>
              <button onClick={() => game.respondVeto(false)}
                className="py-3 px-6 rounded-xl bg-regime-primary hover:bg-regime-accent font-bold transition cursor-pointer">
                {t.play.vetoReject}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
