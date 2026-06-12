'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { GameEngine } from '@/engine/GameEngine';
import { PeerHost } from '@/network/PeerHost';
import { PeerClient } from '@/network/PeerClient';
import { PublicGameState, GamePhase, PlayerPrivateState, CardType, Party, Role } from '@/engine/types';
import { HostMessage, ClientMessage } from '@/network/events';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/fmt';
import { Button } from '@/components/ui/Button';
import { GameBoard } from '@/components/game/GameBoard';
import { PlayerCircle } from '@/components/game/PlayerCircle';
import { NightPhase } from '@/components/game/NightPhase';
import { VotingPanel } from '@/components/game/VotingPanel';
import { PresidentLegislativeView, CouncilLegislativeView, WaitingForLegislative } from '@/components/game/LegislativeView';
import { ExecutiveAction } from '@/components/game/ExecutiveAction';
import { GameOverScreen } from '@/components/game/GameOverScreen';

export default function GamePage() {
  const { t, href } = useI18n();
  const params = useParams();
  const searchParams = useSearchParams();
  const roomId = params.roomId as string;
  const playerName = searchParams.get('name') || '';
  const isHost = searchParams.get('host') === 'true';
  const joinCode = searchParams.get('code') || '';

  // Core state
  const [gameState, setGameState] = useState<PublicGameState | null>(null);
  const [privateState, setPrivateState] = useState<PlayerPrivateState | null>(null);
  const [players, setPlayers] = useState<{ id: string; name: string }[]>([]);
  const [roomCode, setRoomCode] = useState(joinCode || '');
  const [myPlayerId, setMyPlayerId] = useState(isHost ? 'player-0' : '');
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');
  const [errorMsg, setErrorMsg] = useState('');

  // Private card data (only sent to relevant player)
  const [presidentCards, setPresidentCards] = useState<CardType[]>([]);
  const [councilCards, setCouncilCards] = useState<CardType[]>([]);
  const [investigationResult, setInvestigationResult] = useState<Party | null>(null);
  const [policyPeekCards, setPolicyPeekCards] = useState<CardType[]>([]);
  const [allRoles, setAllRoles] = useState<Record<string, Role>>({});

  const engineRef = useRef<GameEngine | null>(null);
  const hostRef = useRef<PeerHost | null>(null);
  const clientRef = useRef<PeerClient | null>(null);
  const playersRef = useRef<{ id: string; name: string }[]>([]);
  useEffect(() => { playersRef.current = players; }, [players]);

  // ==========================================
  // HOST LOGIC
  // ==========================================

  const broadcastGameState = useCallback(() => {
    if (!engineRef.current) return;
    const engine = engineRef.current;
    const publicState = engine.getPublicState();
    setGameState(publicState);

    // Set host's own private state
    const hostPrivate = engine.getPlayerPrivateState('player-0');
    if (hostPrivate) setPrivateState(hostPrivate);

    // Send president's cards if it's legislative phase
    if (publicState.phase === GamePhase.LEGISLATIVE_PRESIDENT && publicState.presidentId === 'player-0') {
      setPresidentCards(engine.getPresidentCards());
    }
    if (publicState.phase === GamePhase.LEGISLATIVE_COUNCIL && publicState.councilCandidateId === 'player-0') {
      setCouncilCards(engine.getCouncilCards());
    }

    // Game over — save all roles for reveal
    if (publicState.phase === GamePhase.GAME_OVER) {
      setAllRoles(engine.getAllRoles());
    }

    if (!hostRef.current) return;

    // Broadcast public state to all connected players
    hostRef.current.broadcast({ type: 'game-state', state: publicState });

    // Send private info to each remote player
    const playerList = hostRef.current.getPlayerList();
    for (const p of playerList) {
      if (p.id === 'player-0') continue;

      // Identity
      const priv = engine.getPlayerPrivateState(p.id);
      if (priv) {
        hostRef.current.sendToPlayer(p.id, {
          type: 'your-identity', role: priv.role, party: priv.party, allies: priv.allies,
        });
      }

      // President cards
      if (publicState.phase === GamePhase.LEGISLATIVE_PRESIDENT && publicState.presidentId === p.id) {
        hostRef.current.sendToPlayer(p.id, { type: 'president-cards', cards: engine.getPresidentCards() });
      }

      // Council cards
      if (publicState.phase === GamePhase.LEGISLATIVE_COUNCIL && publicState.councilCandidateId === p.id) {
        hostRef.current.sendToPlayer(p.id, { type: 'council-cards', cards: engine.getCouncilCards() });
      }

      // Game over roles
      if (publicState.phase === GamePhase.GAME_OVER) {
        hostRef.current.sendToPlayer(p.id, {
          type: 'game-over',
          winner: publicState.winner!,
          reason: publicState.winReason!,
          allRoles: engine.getAllRoles(),
        });
      }
    }
  }, []);

  const handleHostMessage = useCallback((playerId: string, msg: ClientMessage) => {
    if (!engineRef.current) return;
    const engine = engineRef.current;

    switch (msg.type) {
      case 'nominate-council':
        engine.nominateCouncil(playerId, msg.targetId);
        break;
      case 'cast-vote':
        engine.castVote(playerId, msg.vote);
        break;
      case 'president-discard':
        engine.presidentDiscard(msg.cardIndex);
        break;
      case 'council-discard':
        engine.councilDiscard(msg.cardIndex);
        break;
      case 'investigate-player': {
        const result = engine.investigatePlayer(msg.targetId);
        if (result !== null) {
          if (playerId === 'player-0') {
            setInvestigationResult(result);
          } else {
            hostRef.current?.sendToPlayer(playerId, { type: 'investigation-result', party: result });
          }
        }
        break;
      }
      case 'special-election-pick':
        engine.specialElectionPick(msg.targetId);
        break;
      case 'acknowledge-peek': {
        const cards = engine.policyPeek();
        if (playerId === 'player-0') {
          setPolicyPeekCards(cards);
        } else {
          hostRef.current?.sendToPlayer(playerId, { type: 'policy-peek', cards });
        }
        break;
      }
      case 'execute-player':
        engine.executePlayer(msg.targetId);
        break;
      case 'propose-veto':
        engine.proposeVeto();
        break;
      case 'respond-veto':
        engine.respondVeto(msg.accept);
        break;
      case 'finish-night':
        engine.finishNightPhase();
        break;
      case 'chat-message':
        hostRef.current?.broadcast({
          type: 'chat', playerId, name: playersRef.current.find(p => p.id === playerId)?.name || '', message: msg.message,
        });
        break;
    }

    broadcastGameState();
  }, [broadcastGameState]);

  // Initialize host
  useEffect(() => {
    if (!isHost || hostRef.current) return;

    const engine = new GameEngine(broadcastGameState);
    engineRef.current = engine;

    const host = new PeerHost({
      hostName: playerName,
      onPlayerJoined: (playerList) => setPlayers(playerList),
      onPlayerLeft: (pid) => setPlayers(prev => prev.filter(p => p.id !== pid)),
      onMessage: handleHostMessage,
      onReady: (code) => {
        setRoomCode(code);
        setConnectionStatus('connected');
        setPlayers([{ id: 'player-0', name: playerName }]);
      },
      onError: (err) => { setErrorMsg(err); setConnectionStatus('error'); },
    });

    hostRef.current = host;
    host.create().catch(() => {});
    return () => {
      host.destroy();
      hostRef.current = null;
      engineRef.current = null;
    };
  }, [isHost, playerName, broadcastGameState, handleHostMessage]);

  // ==========================================
  // CLIENT LOGIC
  // ==========================================

  useEffect(() => {
    if (isHost || clientRef.current || !joinCode) return;

    const client = new PeerClient({
      onMessage: (msg: HostMessage) => {
        switch (msg.type) {
          case 'assigned-id': setMyPlayerId(msg.playerId); break;
          case 'game-state': setGameState(msg.state); break;
          case 'player-joined': setPlayers(msg.players); break;
          case 'your-identity': setPrivateState({ role: msg.role, party: msg.party, allies: msg.allies }); break;
          case 'president-cards': setPresidentCards(msg.cards); break;
          case 'council-cards': setCouncilCards(msg.cards); break;
          case 'investigation-result': setInvestigationResult(msg.party); break;
          case 'policy-peek': setPolicyPeekCards(msg.cards); break;
          case 'game-over': setAllRoles(msg.allRoles); break;
        }
      },
      onConnected: () => setConnectionStatus('connected'),
      onDisconnected: () => { setConnectionStatus('error'); setErrorMsg(t.online.disconnected); },
      onError: (err) => { setErrorMsg(err); setConnectionStatus('error'); },
    });

    clientRef.current = client;
    client.connect(joinCode, playerName).catch(() => {});
    return () => {
      client.disconnect();
      clientRef.current = null;
    };
  }, [isHost, joinCode, playerName]);

  // ==========================================
  // GAME ACTIONS
  // ==========================================

  const startGame = () => {
    if (!isHost || !engineRef.current || !hostRef.current) return;
    engineRef.current.startGame(hostRef.current.getPlayerNames());
    broadcastGameState();
  };

  const sendAction = (msg: ClientMessage) => {
    if (isHost) { handleHostMessage('player-0', msg); }
    else { clientRef.current?.send(msg); }
  };

  // ==========================================
  // RENDER
  // ==========================================

  if (connectionStatus === 'connecting') {
    return (
      <main className="flex-1 flex items-center justify-center">
        <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-2xl text-gold-accent">{t.online.connecting}</motion.div>
      </main>
    );
  }

  if (connectionStatus === 'error') {
    return (
      <main className="flex-1 flex flex-col items-center justify-center gap-4 p-6">
        <p className="text-regime-accent text-xl">{errorMsg}</p>
        <Button variant="ghost" onClick={() => window.location.href = href('/lobby')}>
          {t.online.backToLobby}
        </Button>
      </main>
    );
  }

  // --- WAITING ROOM ---
  if (!gameState || gameState.phase === GamePhase.LOBBY) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md mx-auto text-center space-y-6">
          <h1 className="text-3xl font-bold">{t.online.waitingRoom}</h1>
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <p className="text-sm text-text-light/70 mb-2">{t.online.roomCode}</p>
            <p className="text-4xl font-mono tracking-[0.4em] text-gold-accent font-bold" dir="ltr">{roomCode}</p>
            <p className="text-xs text-text-light/60 mt-2">{t.online.roomCodeHint}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-text-light/70">{fmt(t.online.playersLabel, { count: players.length })}</p>
            {players.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="py-2 px-4 rounded-lg bg-white/5 flex items-center justify-between">
                <span>{p.name}</span>
                <div className="flex gap-2">
                  {i === 0 && <span className="text-xs text-gold-accent bg-gold-accent/10 px-2 py-0.5 rounded">{t.online.hostBadge}</span>}
                  {p.id === myPlayerId && <span className="text-xs text-revolution-accent bg-revolution-accent/10 px-2 py-0.5 rounded">{t.online.youBadge}</span>}
                </div>
              </motion.div>
            ))}
          </div>
          {isHost ? (
            <Button variant="revolution" size="lg" fullWidth onClick={startGame} disabled={players.length < 5}>
              {players.length < 5 ? fmt(t.online.needMore, { count: 5 - players.length }) : t.online.startBtn}
            </Button>
          ) : (
            <p className="text-text-light/70 text-sm">{t.online.waitingForHost}</p>
          )}
        </div>
      </main>
    );
  }

  // --- NIGHT PHASE ---
  if (gameState.phase === GamePhase.NIGHT) {
    return (
      <NightPhase
        privateState={privateState}
        playerName={playerName}
        onContinue={() => sendAction({ type: 'finish-night' })}
      />
    );
  }

  // --- GAME OVER ---
  if (gameState.phase === GamePhase.GAME_OVER && gameState.winner && gameState.winReason) {
    return (
      <GameOverScreen
        winner={gameState.winner}
        reason={gameState.winReason}
        allRoles={allRoles}
        players={gameState.players}
        onPlayAgain={() => window.location.href = href('/lobby')}
        onExit={() => window.location.href = href('/')}
      />
    );
  }

  // --- MAIN GAME VIEW ---
  const president = gameState.players.find(p => p.id === gameState.presidentId);
  const candidate = gameState.players.find(p => p.id === gameState.councilCandidateId);
  const isPresident = myPlayerId === gameState.presidentId;
  const isCouncil = myPlayerId === gameState.councilCandidateId;

  return (
    <main
      className="flex-1 flex flex-col max-w-2xl mx-auto w-full"
      style={{
        padding: 'var(--pad-screen)',
        paddingBottom: 'max(var(--pad-screen), env(safe-area-inset-bottom))',
      }}
    >
      {/* Game Board */}
      <GameBoard
        greenEnacted={gameState.greenEnacted}
        redEnacted={gameState.redEnacted}
        electionTracker={gameState.electionTracker}
        drawPileCount={gameState.drawPileCount}
        vetoUnlocked={gameState.vetoUnlocked}
        playerCount={gameState.playerCount}
      />

      {/* Phase banner */}
      <div className="text-center my-4 py-2 px-4 rounded-lg bg-white/5">
        <p className="text-sm font-bold text-gold-accent">{t.game.phases[gameState.phase]}</p>
        {president && (
          <p className="text-sm text-text-light/70">
            {t.play.presidentLabel} <span className="text-gold-accent">👑 {president.name}</span>
            {candidate && <> | {t.play.councilLabel} <span className="text-revolution-accent">⚖️ {candidate.name}</span></>}
          </p>
        )}
      </div>

      {/* Phase-specific UI */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {/* ELECTION NOMINATION */}
        {gameState.phase === GamePhase.ELECTION_NOMINATION && (
          isPresident ? (
            <div className="w-full space-y-4 text-center">
              <p className="text-xl font-bold">{t.play.nominationHeading}</p>
              <PlayerCircle
                players={gameState.players}
                presidentId={gameState.presidentId}
                councilCandidateId={null}
                myPlayerId={myPlayerId}
                selectablePlayers={gameState.players
                  .filter(p => p.isAlive && p.id !== myPlayerId && p.id !== gameState.prevCouncilId
                    && (gameState.playerCount <= 5 || p.id !== gameState.prevPresidentId))
                  .map(p => p.id)}
                onPlayerClick={(id) => sendAction({ type: 'nominate-council', targetId: id })}
                hint={t.play.nominationHint}
              />
            </div>
          ) : (
            <p className="text-xl text-text-light/70">{fmt(t.online.waitingForNomination, { name: president?.name || '' })}</p>
          )
        )}

        {/* ELECTION VOTING */}
        {gameState.phase === GamePhase.ELECTION_VOTING && candidate && president && (
          <VotingPanel
            candidateName={candidate.name}
            presidentName={president.name}
            hasVoted={!!gameState.votes?.[myPlayerId]}
            onVote={(vote) => sendAction({ type: 'cast-vote', vote })}
          />
        )}

        {/* LEGISLATIVE - PRESIDENT */}
        {gameState.phase === GamePhase.LEGISLATIVE_PRESIDENT && (
          isPresident && presidentCards.length > 0 ? (
            <PresidentLegislativeView
              cards={presidentCards}
              onDiscard={(idx) => {
                sendAction({ type: 'president-discard', cardIndex: idx });
                setPresidentCards([]);
              }}
            />
          ) : (
            <WaitingForLegislative />
          )
        )}

        {/* LEGISLATIVE - COUNCIL */}
        {gameState.phase === GamePhase.LEGISLATIVE_COUNCIL && (
          isCouncil && councilCards.length > 0 ? (
            <CouncilLegislativeView
              cards={councilCards}
              vetoUnlocked={gameState.vetoUnlocked}
              onDiscard={(idx) => {
                sendAction({ type: 'council-discard', cardIndex: idx });
                setCouncilCards([]);
              }}
              onVeto={() => sendAction({ type: 'propose-veto' })}
            />
          ) : (
            <WaitingForLegislative />
          )
        )}

        {/* EXECUTIVE ACTION */}
        {gameState.phase === GamePhase.EXECUTIVE_ACTION && (
          <ExecutiveAction
            power={gameState.currentExecutivePower}
            players={gameState.players}
            myPlayerId={myPlayerId}
            presidentId={gameState.presidentId}
            isPresident={isPresident}
            onInvestigate={(id) => sendAction({ type: 'investigate-player', targetId: id })}
            onSpecialElection={(id) => sendAction({ type: 'special-election-pick', targetId: id })}
            onPolicyPeek={() => sendAction({ type: 'acknowledge-peek' })}
            onExecution={(id) => sendAction({ type: 'execute-player', targetId: id })}
            investigationResult={investigationResult}
            policyPeekCards={policyPeekCards}
          />
        )}

        {/* VETO */}
        {gameState.phase === GamePhase.VETO && (
          isPresident ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="w-full space-y-6 text-center">
              <div className="text-4xl">🛡️</div>
              <p className="text-xl font-bold text-gold-accent">{t.online.vetoTitle}</p>
              <p className="text-text-light/70">{t.online.vetoSubtitle}</p>
              <div className="flex gap-4 justify-center">
                <Button variant="revolution" onClick={() => sendAction({ type: 'respond-veto', accept: true })}>
                  {t.online.vetoApprove}
                </Button>
                <Button variant="regime" onClick={() => sendAction({ type: 'respond-veto', accept: false })}>
                  {t.online.vetoReject}
                </Button>
              </div>
            </motion.div>
          ) : (
            <div className="text-center space-y-4">
              <div className="text-4xl">🛡️</div>
              <p className="text-xl text-gold-accent">{t.online.vetoWaitingTitle}</p>
              <p className="text-text-light/70">{t.online.vetoWaitingSubtitle}</p>
            </div>
          )
        )}
      </div>
    </main>
  );
}
