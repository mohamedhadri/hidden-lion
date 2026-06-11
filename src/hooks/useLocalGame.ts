import { useState, useCallback, useRef, useEffect } from 'react';
import { GameEngine } from '@/engine/GameEngine';
import {
  PublicGameState,
  PlayerPrivateState,
  CardType,
  Party,
  GamePhase,
  Role,
} from '@/engine/types';
import { defaultRng } from '@/engine/rng';
import { createBotCtx, nextBotMove, applyBotAction, peekBotActor, BotDriverCtx } from '@/engine/bots/botDriver';
import { BOT_ACTION_DELAY_MS, BOT_VOTE_DELAY_MS } from '@/lib/constants';

/** One seat at the local table — either a named human or a bot. */
export interface LocalSeat {
  name: string;
  isBot: boolean;
}

/**
 * Hook for pass-and-play (local) mode.
 * The GameEngine runs directly in the browser.
 * Players take turns on the same device; bot seats act automatically
 * through the bot driver with a short readable delay.
 */
export function useLocalGame() {
  const engineRef = useRef<GameEngine | null>(null);
  const botIdsRef = useRef<Set<string>>(new Set());
  const botCtxRef = useRef<BotDriverCtx>(createBotCtx());
  const currentPlayerIdRef = useRef<string>('');
  const [gameState, setGameState] = useState<PublicGameState | null>(null);
  const [privateState, setPrivateState] = useState<PlayerPrivateState | null>(null);
  const [currentPlayerId, setCurrentPlayerId] = useState<string>('');
  const [showPassScreen, setShowPassScreen] = useState(false);
  const [presidentCards, setPresidentCards] = useState<CardType[]>([]);
  const [councilCards, setCouncilCards] = useState<CardType[]>([]);
  const [investigationResult, setInvestigationResult] = useState<Party | null>(null);
  const [policyPeekCards, setPolicyPeekCards] = useState<CardType[]>([]);

  const updateState = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setGameState(engine.getPublicState());

    // Keep the device holder's private cards in sync regardless of WHO
    // triggered the transition (human action, bot action, vote resolution).
    const pid = currentPlayerIdRef.current;
    if (engine.getPhase() === GamePhase.LEGISLATIVE_PRESIDENT && engine.getPresidentId() === pid) {
      setPresidentCards(engine.getPresidentCards());
    }
    if (engine.getPhase() === GamePhase.LEGISLATIVE_COUNCIL && engine.getCouncilCandidateId() === pid) {
      setCouncilCards(engine.getCouncilCards());
    }
  }, []);

  const startGame = useCallback((seats: LocalSeat[]) => {
    const engine = new GameEngine(updateState);
    engineRef.current = engine;
    engine.startGame(seats.map(s => s.name));

    // Seat order maps 1:1 to engine player ids (player-0, player-1, ...).
    const botIds = new Set<string>();
    seats.forEach((s, i) => {
      if (s.isBot) botIds.add(`player-${i}`);
    });
    botIdsRef.current = botIds;
    botCtxRef.current = createBotCtx();

    // Start with the first human seeing their identity.
    const firstHumanIndex = seats.findIndex(s => !s.isBot);
    const firstId = firstHumanIndex >= 0 ? `player-${firstHumanIndex}` : '';
    currentPlayerIdRef.current = firstId;
    setCurrentPlayerId(firstId);
    setShowPassScreen(false);
    updateState();

    setPrivateState(firstId ? engine.getPlayerPrivateState(firstId) : null);
  }, [updateState]);

  /** Whether a seat is bot-controlled. */
  const isBot = useCallback((playerId: string) => botIdsRef.current.has(playerId), []);

  /** Alive players who haven't voted yet (engine is the source of truth). */
  const getPendingVoterIds = useCallback(
    () => engineRef.current?.getPendingVoterIds() ?? [],
    [],
  );

  // Bot driver loop: whenever the engine state changes and a bot holds the
  // action, apply its move after a short delay. Each applied move refreshes
  // gameState, which re-fires this effect until no bot has to act.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !gameState || botIdsRef.current.size === 0) return;
    if (!peekBotActor(engine, botIdsRef.current, botCtxRef.current)) return;

    const delay = gameState.phase === GamePhase.ELECTION_VOTING ? BOT_VOTE_DELAY_MS : BOT_ACTION_DELAY_MS;
    const t = setTimeout(() => {
      // Recompute inside the timeout — defensive against StrictMode re-runs
      // and human actions that landed while the timer was pending.
      const move = nextBotMove(engine, botIdsRef.current, botCtxRef.current, defaultRng);
      if (!move) return;
      applyBotAction(engine, move, botCtxRef.current);
      updateState();
    }, delay);
    return () => clearTimeout(t);
  }, [gameState, updateState]);

  /** Switch to a specific player's view (after device pass) */
  const switchToPlayer = useCallback((playerId: string) => {
    if (!engineRef.current) return;
    currentPlayerIdRef.current = playerId;
    setCurrentPlayerId(playerId);
    setShowPassScreen(false);

    const priv = engineRef.current.getPlayerPrivateState(playerId);
    setPrivateState(priv);

    // If this player is president during legislative, show their cards
    if (engineRef.current.getPhase() === GamePhase.LEGISLATIVE_PRESIDENT &&
        engineRef.current.getPresidentId() === playerId) {
      setPresidentCards(engineRef.current.getPresidentCards());
    }
    if (engineRef.current.getPhase() === GamePhase.LEGISLATIVE_COUNCIL &&
        engineRef.current.getCouncilCandidateId() === playerId) {
      setCouncilCards(engineRef.current.getCouncilCards());
    }
  }, []);

  /** Show "pass device" screen before switching player */
  const requestPassDevice = useCallback((nextPlayerId: string) => {
    setShowPassScreen(true);
    currentPlayerIdRef.current = nextPlayerId;
    setCurrentPlayerId(nextPlayerId);
    setPresidentCards([]);
    setCouncilCards([]);
    setInvestigationResult(null);
    setPolicyPeekCards([]);
  }, []);

  // Game actions
  const nominateCouncil = useCallback((targetId: string) => {
    engineRef.current?.nominateCouncil(currentPlayerId, targetId);
    updateState();
  }, [currentPlayerId, updateState]);

  const castVote = useCallback((vote: 'approve' | 'disapprove') => {
    engineRef.current?.castVote(currentPlayerId, vote);
    updateState();
  }, [currentPlayerId, updateState]);

  const presidentDiscard = useCallback((cardIndex: number) => {
    engineRef.current?.presidentDiscard(cardIndex);
    updateState();
    // Council needs to see their cards next
    if (engineRef.current) {
      setCouncilCards(engineRef.current.getCouncilCards());
    }
  }, [updateState]);

  const councilDiscard = useCallback((cardIndex: number) => {
    engineRef.current?.councilDiscard(cardIndex);
    updateState();
  }, [updateState]);

  const investigatePlayer = useCallback((targetId: string) => {
    const result = engineRef.current?.investigatePlayer(targetId) ?? null;
    setInvestigationResult(result);
    updateState();
  }, [updateState]);

  const specialElectionPick = useCallback((targetId: string) => {
    engineRef.current?.specialElectionPick(targetId);
    updateState();
  }, [updateState]);

  const policyPeek = useCallback(() => {
    const cards = engineRef.current?.policyPeek() ?? [];
    setPolicyPeekCards(cards);
    updateState();
  }, [updateState]);

  const executePlayer = useCallback((targetId: string) => {
    engineRef.current?.executePlayer(targetId);
    updateState();
  }, [updateState]);

  const proposeVeto = useCallback(() => {
    engineRef.current?.proposeVeto();
    updateState();
  }, [updateState]);

  const respondVeto = useCallback((accept: boolean) => {
    engineRef.current?.respondVeto(accept);
    updateState();
  }, [updateState]);

  const finishNight = useCallback(() => {
    engineRef.current?.finishNightPhase();
    updateState();
  }, [updateState]);

  /** Full role map for the game-over reveal. */
  const getAllRoles = useCallback((): Record<string, Role> => {
    return engineRef.current?.getAllRoles() ?? {};
  }, []);

  // NOTE: no unmount cleanup that nulls engineRef — React StrictMode runs
  // effect cleanups once during its simulated remount in dev, which would
  // leave the page running against a dead engine. The engine is plain
  // memory; dropping the component frees it via GC.

  return {
    gameState,
    privateState,
    currentPlayerId,
    showPassScreen,
    presidentCards,
    councilCards,
    investigationResult,
    policyPeekCards,
    startGame,
    switchToPlayer,
    requestPassDevice,
    nominateCouncil,
    castVote,
    presidentDiscard,
    councilDiscard,
    investigatePlayer,
    specialElectionPick,
    policyPeek,
    executePlayer,
    proposeVeto,
    respondVeto,
    finishNight,
    getAllRoles,
    isBot,
    getPendingVoterIds,
  };
}
