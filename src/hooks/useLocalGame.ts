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

/**
 * Hook for pass-and-play (local) mode.
 * The GameEngine runs directly in the browser.
 * Players take turns on the same device.
 */
export function useLocalGame() {
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<PublicGameState | null>(null);
  const [privateState, setPrivateState] = useState<PlayerPrivateState | null>(null);
  const [currentPlayerId, setCurrentPlayerId] = useState<string>('');
  const [showPassScreen, setShowPassScreen] = useState(false);
  const [presidentCards, setPresidentCards] = useState<CardType[]>([]);
  const [councilCards, setCouncilCards] = useState<CardType[]>([]);
  const [investigationResult, setInvestigationResult] = useState<Party | null>(null);
  const [policyPeekCards, setPolicyPeekCards] = useState<CardType[]>([]);

  const updateState = useCallback(() => {
    if (!engineRef.current) return;
    const pubState = engineRef.current.getPublicState();
    setGameState(pubState);
  }, []);

  const startGame = useCallback((playerNames: string[]) => {
    const engine = new GameEngine(updateState);
    engineRef.current = engine;
    engine.startGame(playerNames);

    // Start with first player seeing their identity
    setCurrentPlayerId('player-0');
    setShowPassScreen(false);
    updateState();

    const priv = engine.getPlayerPrivateState('player-0');
    setPrivateState(priv);
  }, [updateState]);

  /** Switch to a specific player's view (after device pass) */
  const switchToPlayer = useCallback((playerId: string) => {
    if (!engineRef.current) return;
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

  // Cleanup engine on unmount
  useEffect(() => {
    return () => {
      engineRef.current = null;
    };
  }, []);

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
  };
}
