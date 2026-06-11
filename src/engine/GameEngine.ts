import { Deck } from './Deck';
import { assignRoles, getNightPhaseAllies } from './RoleAssigner';
import { Rng, defaultRng } from './rng';
import {
  CardType,
  ExecutivePower,
  FullGameState,
  GameOverReason,
  GamePhase,
  Party,
  Player,
  PlayerPrivateState,
  PublicGameState,
  PublicPlayer,
  Role,
  getExecutivePower,
} from './types';
import {
  MIN_PLAYERS,
  MAX_PLAYERS,
  GREEN_WIN_COUNT,
  RED_WIN_COUNT,
  VETO_UNLOCK_THRESHOLD,
} from '@/lib/constants';

/**
 * GameEngine — the core state machine for "الأسد الخفي" (The Hidden Lion).
 *
 * This class is pure logic with no networking awareness.
 * It runs on the host's browser (online) or directly in-browser (local mode).
 */
export class GameEngine {
  private state: FullGameState;
  private deck: Deck;
  private onStateChange?: () => void;
  private rng: Rng;

  constructor(onStateChange?: () => void, rng: Rng = defaultRng) {
    this.rng = rng;
    this.deck = new Deck(rng);
    this.onStateChange = onStateChange;
    this.state = this.createInitialState();
  }

  private createInitialState(): FullGameState {
    return {
      phase: GamePhase.LOBBY,
      players: [],
      drawPile: [],
      discardPile: [],
      greenEnacted: 0,
      redEnacted: 0,
      electionTracker: 0,
      presidentIndex: -1,
      councilCandidateId: null,
      prevPresidentId: null,
      prevCouncilId: null,
      votes: {},
      presidentCards: [],
      councilCards: [],
      vetoUnlocked: false,
      specialElectionPresidentIndex: null,
      winner: null,
      winReason: null,
      currentExecutivePower: ExecutivePower.NONE,
      playerCount: 0,
    };
  }

  // ==========================================
  // GAME LIFECYCLE
  // ==========================================

  /** Start the game with player names */
  startGame(playerNames: string[]): void {
    if (playerNames.length < MIN_PLAYERS || playerNames.length > MAX_PLAYERS) {
      throw new Error('يجب أن يكون عدد اللاعبين بين 5 و 10');
    }

    // Assign roles
    const players = assignRoles(playerNames, this.rng);

    // Reset deck
    this.deck.reset();

    // Pick random starting president
    const startingPresidentIndex = Math.floor(this.rng() * players.length);

    this.state = {
      ...this.createInitialState(),
      phase: GamePhase.NIGHT,
      players,
      playerCount: players.length,
      presidentIndex: startingPresidentIndex,
      drawPile: this.deck.getDrawPile(),
      discardPile: [],
    };

    this.notify();
  }

  /** Transition from night phase to first election */
  finishNightPhase(): void {
    if (this.state.phase !== GamePhase.NIGHT) return;
    this.state.phase = GamePhase.ELECTION_NOMINATION;
    this.notify();
  }

  // ==========================================
  // ELECTION PHASE
  // ==========================================

  /** Get list of players eligible to be nominated as Council President */
  getEligibleCandidates(): string[] {
    const alivePlayers = this.state.players.filter(p => p.isAlive);
    const currentPresidentId = this.state.players[this.state.presidentIndex]?.id;

    return alivePlayers
      .filter(p => {
        // Can't nominate yourself (president)
        if (p.id === currentPresidentId) return false;

        // Can't nominate previous council president
        if (p.id === this.state.prevCouncilId) return false;

        // Can't nominate previous president (unless only MIN_PLAYERS players)
        if (this.state.playerCount > MIN_PLAYERS && p.id === this.state.prevPresidentId) return false;

        // With 5 players, only prev council is excluded (not prev president)
        return true;
      })
      .map(p => p.id);
  }

  /** President nominates a Council President candidate */
  nominateCouncil(playerId: string, candidateId: string): void {
    if (this.state.phase !== GamePhase.ELECTION_NOMINATION) return;

    const president = this.state.players[this.state.presidentIndex];
    if (president.id !== playerId) return; // Only president can nominate

    const eligible = this.getEligibleCandidates();
    if (!eligible.includes(candidateId)) return; // Must be eligible

    this.state.councilCandidateId = candidateId;
    this.state.votes = {};
    this.state.phase = GamePhase.ELECTION_VOTING;
    this.notify();
  }

  /** A player casts their vote */
  castVote(playerId: string, vote: 'approve' | 'disapprove'): void {
    if (this.state.phase !== GamePhase.ELECTION_VOTING) return;

    const player = this.state.players.find(p => p.id === playerId);
    if (!player || !player.isAlive) return;
    if (this.state.votes[playerId]) return; // Already voted

    this.state.votes[playerId] = vote;

    // Check if all alive players have voted
    const alivePlayerIds = this.state.players.filter(p => p.isAlive).map(p => p.id);
    const allVoted = alivePlayerIds.every(id => this.state.votes[id]);

    if (allVoted) {
      this.resolveElection();
    }

    this.notify();
  }

  /** Count votes and determine election result */
  private resolveElection(): void {
    const approveCount = Object.values(this.state.votes).filter(v => v === 'approve').length;
    const totalVotes = Object.values(this.state.votes).length;
    const passed = approveCount > totalVotes / 2; // Strict majority

    if (passed) {
      // Check if Hidden Lion is being elected as Council President after 3+ red
      if (this.state.redEnacted >= 3 && this.state.councilCandidateId) {
        const candidate = this.state.players.find(p => p.id === this.state.councilCandidateId);
        if (candidate?.role === Role.HIDDEN_LION) {
          // REGIME WINS — Hidden Lion became Council President
          this.state.winner = 'regime';
          this.state.winReason = GameOverReason.LION_ELECTED;
          this.state.phase = GamePhase.GAME_OVER;
          this.notify();
          return;
        }
      }

      // Election passed — move to legislative session
      this.state.prevPresidentId = this.state.players[this.state.presidentIndex].id;
      this.state.prevCouncilId = this.state.councilCandidateId;
      this.state.electionTracker = 0;

      // President draws 3 cards
      const cards = this.deck.draw(3);
      this.state.presidentCards = cards;
      this.state.councilCards = [];
      this.state.drawPile = this.deck.getDrawPile();
      this.state.phase = GamePhase.LEGISLATIVE_PRESIDENT;
    } else {
      // Election failed
      this.state.electionTracker++;

      if (this.state.electionTracker >= 3) {
        // CHAOS — top card auto-enacted
        this.handleChaos();
      } else {
        // Advance to next president
        this.advancePresident();
        this.state.councilCandidateId = null;
        this.state.phase = GamePhase.ELECTION_NOMINATION;
      }
    }

    this.notify();
  }

  // ==========================================
  // LEGISLATIVE SESSION
  // ==========================================

  /** President discards one of their 3 cards, passes 2 to council */
  presidentDiscard(cardIndex: number): void {
    if (this.state.phase !== GamePhase.LEGISLATIVE_PRESIDENT) return;
    if (cardIndex < 0 || cardIndex >= this.state.presidentCards.length) return;

    const discarded = this.state.presidentCards.splice(cardIndex, 1);
    this.deck.discard(discarded);
    this.state.discardPile = this.deck.getDiscardPile();

    // Pass remaining 2 to council
    this.state.councilCards = [...this.state.presidentCards];
    this.state.presidentCards = [];
    this.state.phase = GamePhase.LEGISLATIVE_COUNCIL;
    this.notify();
  }

  /** Council President discards one of 2 cards, enacts the other */
  councilDiscard(cardIndex: number): void {
    if (this.state.phase !== GamePhase.LEGISLATIVE_COUNCIL) return;
    if (cardIndex < 0 || cardIndex >= this.state.councilCards.length) return;

    const discarded = this.state.councilCards.splice(cardIndex, 1);
    this.deck.discard(discarded);
    this.state.discardPile = this.deck.getDiscardPile();

    // Enact the remaining card
    const enacted = this.state.councilCards[0];
    this.state.councilCards = [];
    this.enactPolicy(enacted);
  }

  /**
   * Apply the effect of a policy card (increment counters, check win).
   * Returns true if the game ended due to this card.
   */
  private applyPolicyEffect(card: CardType): boolean {
    if (card === CardType.PEOPLES_DEMAND) {
      this.state.greenEnacted++;
      if (this.state.greenEnacted >= GREEN_WIN_COUNT) {
        this.state.winner = 'revolution';
        this.state.winReason = GameOverReason.FIVE_GREEN;
        this.state.phase = GamePhase.GAME_OVER;
        return true;
      }
    } else {
      this.state.redEnacted++;
      if (this.state.redEnacted >= VETO_UNLOCK_THRESHOLD) {
        this.state.vetoUnlocked = true;
      }
      if (this.state.redEnacted >= RED_WIN_COUNT) {
        this.state.winner = 'regime';
        this.state.winReason = GameOverReason.SIX_RED;
        this.state.phase = GamePhase.GAME_OVER;
        return true;
      }
    }
    return false;
  }

  /** Enact a policy card (green or red) */
  private enactPolicy(card: CardType): void {
    if (this.applyPolicyEffect(card)) {
      this.notify();
      return;
    }

    if (card === CardType.PEOPLES_DEMAND) {
      // Green enacted — advance to next election (no executive power)
      this.advancePresident();
      this.state.phase = GamePhase.ELECTION_NOMINATION;
    } else {
      // Check for executive power
      const power = getExecutivePower(this.state.playerCount, this.state.redEnacted);
      if (power !== ExecutivePower.NONE) {
        this.state.currentExecutivePower = power;
        this.state.phase = GamePhase.EXECUTIVE_ACTION;
      } else {
        this.advancePresident();
        this.state.phase = GamePhase.ELECTION_NOMINATION;
      }
    }

    this.state.electionTracker = 0;
    this.notify();
  }

  // ==========================================
  // EXECUTIVE ACTIONS
  // ==========================================

  /** Investigate a player's party affiliation */
  investigatePlayer(targetId: string): Party | null {
    if (this.state.phase !== GamePhase.EXECUTIVE_ACTION) return null;
    if (this.state.currentExecutivePower !== ExecutivePower.INVESTIGATE) return null;

    const target = this.state.players.find(p => p.id === targetId);
    if (!target || !target.isAlive || target.hasBeenInvestigated) return null;

    // Can't investigate yourself
    const president = this.state.players[this.state.presidentIndex];
    if (target.id === president.id) return null;

    target.hasBeenInvestigated = true;

    // Move to next election
    this.state.currentExecutivePower = ExecutivePower.NONE;
    this.advancePresident();
    this.state.phase = GamePhase.ELECTION_NOMINATION;
    this.notify();

    return target.party; // President sees this privately
  }

  /** Special election — president picks next president */
  specialElectionPick(targetId: string): void {
    if (this.state.phase !== GamePhase.EXECUTIVE_ACTION) return;
    if (this.state.currentExecutivePower !== ExecutivePower.SPECIAL_ELECTION) return;

    const target = this.state.players.find(p => p.id === targetId);
    if (!target || !target.isAlive) return;

    const president = this.state.players[this.state.presidentIndex];
    if (target.id === president.id) return; // Can't pick yourself

    // Remember where to resume rotation after special election
    this.state.specialElectionPresidentIndex = this.state.presidentIndex;

    // Set the new president
    const targetIndex = this.state.players.findIndex(p => p.id === targetId);
    this.state.presidentIndex = targetIndex;

    this.state.currentExecutivePower = ExecutivePower.NONE;
    this.state.phase = GamePhase.ELECTION_NOMINATION;
    this.notify();
  }

  /** Policy peek — president sees top 3 cards */
  policyPeek(): CardType[] {
    if (this.state.phase !== GamePhase.EXECUTIVE_ACTION) return [];
    if (this.state.currentExecutivePower !== ExecutivePower.POLICY_PEEK) return [];

    const cards = this.deck.peek(3);

    // Move to next election
    this.state.currentExecutivePower = ExecutivePower.NONE;
    this.advancePresident();
    this.state.phase = GamePhase.ELECTION_NOMINATION;
    this.notify();

    return cards; // President sees these privately
  }

  /** Execute (arrest) a player */
  executePlayer(targetId: string): { wasHiddenLion: boolean } {
    if (this.state.phase !== GamePhase.EXECUTIVE_ACTION) return { wasHiddenLion: false };
    if (this.state.currentExecutivePower !== ExecutivePower.EXECUTION) return { wasHiddenLion: false };

    const target = this.state.players.find(p => p.id === targetId);
    if (!target || !target.isAlive) return { wasHiddenLion: false };

    const president = this.state.players[this.state.presidentIndex];
    if (target.id === president.id) return { wasHiddenLion: false }; // Can't arrest yourself

    if (target.role === Role.HIDDEN_LION) {
      // REVOLUTION WINS — Hidden Lion arrested!
      target.isAlive = false;
      this.state.winner = 'revolution';
      this.state.winReason = GameOverReason.LION_ARRESTED;
      this.state.phase = GamePhase.GAME_OVER;
      this.notify();
      return { wasHiddenLion: true };
    }

    // Player eliminated silently (no identity reveal)
    target.isAlive = false;

    this.state.currentExecutivePower = ExecutivePower.NONE;
    this.advancePresident();
    this.state.phase = GamePhase.ELECTION_NOMINATION;
    this.notify();
    return { wasHiddenLion: false };
  }

  // ==========================================
  // VETO
  // ==========================================

  /** Council President proposes veto (only after 5th red) */
  proposeVeto(): void {
    if (this.state.phase !== GamePhase.LEGISLATIVE_COUNCIL) return;
    if (!this.state.vetoUnlocked) return;
    this.state.phase = GamePhase.VETO;
    this.notify();
  }

  /** President responds to veto proposal */
  respondVeto(accept: boolean): void {
    if (this.state.phase !== GamePhase.VETO) return;

    if (accept) {
      // Both cards discarded, election tracker advances
      this.deck.discard(this.state.councilCards);
      this.state.councilCards = [];
      this.state.discardPile = this.deck.getDiscardPile();
      this.state.electionTracker++;

      if (this.state.electionTracker >= 3) {
        this.handleChaos();
      } else {
        this.advancePresident();
        this.state.phase = GamePhase.ELECTION_NOMINATION;
      }
    } else {
      // President rejects veto — council must enact one of the two cards
      this.state.phase = GamePhase.LEGISLATIVE_COUNCIL;
    }

    this.notify();
  }

  // ==========================================
  // HELPERS
  // ==========================================

  /** Handle chaos when election tracker hits 3 */
  private handleChaos(): void {
    this.state.electionTracker = 0;

    // Enact top card from deck
    const card = this.deck.drawOne();
    if (card !== null) {
      // Reset term limits during chaos
      this.state.prevPresidentId = null;
      this.state.prevCouncilId = null;
      this.state.drawPile = this.deck.getDrawPile();

      // Enact without executive power
      if (this.applyPolicyEffect(card)) {
        this.notify();
        return;
      }
    }

    // Continue to next election
    this.advancePresident();
    this.state.phase = GamePhase.ELECTION_NOMINATION;
  }

  /** Advance presidency to the next alive player */
  private advancePresident(): void {
    // If returning from special election, resume from where we left off
    if (this.state.specialElectionPresidentIndex !== null) {
      this.state.presidentIndex = this.state.specialElectionPresidentIndex;
      this.state.specialElectionPresidentIndex = null;
    }

    let nextIndex = (this.state.presidentIndex + 1) % this.state.players.length;
    let attempts = 0;

    while (!this.state.players[nextIndex].isAlive && attempts < this.state.players.length) {
      nextIndex = (nextIndex + 1) % this.state.players.length;
      attempts++;
    }

    this.state.presidentIndex = nextIndex;
    this.state.councilCandidateId = null;
  }

  // ==========================================
  // STATE QUERIES
  // ==========================================

  /** Get public state (safe to send to all players) */
  getPublicState(): PublicGameState {
    const president = this.state.players[this.state.presidentIndex];

    return {
      phase: this.state.phase,
      players: this.state.players.map(p => ({
        id: p.id,
        name: p.name,
        isAlive: p.isAlive,
      })),
      greenEnacted: this.state.greenEnacted,
      redEnacted: this.state.redEnacted,
      electionTracker: this.state.electionTracker,
      presidentId: president?.id || '',
      councilCandidateId: this.state.councilCandidateId,
      prevPresidentId: this.state.prevPresidentId,
      prevCouncilId: this.state.prevCouncilId,
      vetoUnlocked: this.state.vetoUnlocked,
      winner: this.state.winner,
      winReason: this.state.winReason,
      currentExecutivePower: this.state.currentExecutivePower,
      drawPileCount: this.deck.getDrawPileCount(),
      votes: this.state.phase === GamePhase.ELECTION_VOTING ? null : this.state.votes,
      playerCount: this.state.playerCount,
    };
  }

  /** Get private state for a specific player */
  getPlayerPrivateState(playerId: string): PlayerPrivateState | null {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return null;

    return {
      role: player.role,
      party: player.party,
      allies: getNightPhaseAllies(player, this.state.players, this.state.playerCount),
    };
  }

  /** Get the president's drawn cards (only for the president during legislative) */
  getPresidentCards(): CardType[] {
    if (this.state.phase !== GamePhase.LEGISLATIVE_PRESIDENT) return [];
    return [...this.state.presidentCards];
  }

  /** Get the council's cards (only for council president during legislative) */
  getCouncilCards(): CardType[] {
    if (this.state.phase !== GamePhase.LEGISLATIVE_COUNCIL && this.state.phase !== GamePhase.VETO) return [];
    return [...this.state.councilCards];
  }

  getPhase(): GamePhase {
    return this.state.phase;
  }

  getPresidentId(): string {
    return this.state.players[this.state.presidentIndex]?.id || '';
  }

  getCouncilCandidateId(): string | null {
    return this.state.councilCandidateId;
  }

  /** Alive players who have not voted yet (empty outside ELECTION_VOTING) */
  getPendingVoterIds(): string[] {
    if (this.state.phase !== GamePhase.ELECTION_VOTING) return [];
    return this.state.players
      .filter(p => p.isAlive && !this.state.votes[p.id])
      .map(p => p.id);
  }

  /** Legal investigation targets: alive, not yet investigated, not the president */
  getInvestigatableTargets(): string[] {
    if (this.state.phase !== GamePhase.EXECUTIVE_ACTION) return [];
    if (this.state.currentExecutivePower !== ExecutivePower.INVESTIGATE) return [];
    const presidentId = this.state.players[this.state.presidentIndex]?.id;
    return this.state.players
      .filter(p => p.isAlive && !p.hasBeenInvestigated && p.id !== presidentId)
      .map(p => p.id);
  }

  /** Get all player roles (for game over reveal) */
  getAllRoles(): Record<string, Role> {
    const roles: Record<string, Role> = {};
    for (const player of this.state.players) {
      roles[player.id] = player.role;
    }
    return roles;
  }

  getPlayers(): PublicPlayer[] {
    return this.state.players.map(p => ({
      id: p.id,
      name: p.name,
      isAlive: p.isAlive,
    }));
  }

  private notify(): void {
    this.state.drawPile = this.deck.getDrawPile();
    this.state.discardPile = this.deck.getDiscardPile();
    this.onStateChange?.();
  }
}
