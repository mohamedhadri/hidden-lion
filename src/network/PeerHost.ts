import Peer, { DataConnection } from 'peerjs';
import { generateRoomCode, roomCodeToPeerId } from './roomCodes';
import { ClientMessage, HostMessage } from './events';
import { MAX_PLAYERS } from '@/lib/constants';

export interface PeerPlayer {
  id: string;
  name: string;
  connection: DataConnection;
}

/**
 * PeerHost — manages the P2P host side.
 * Creates a PeerJS peer, accepts connections, and manages data channels.
 */
export class PeerHost {
  private peer: Peer | null = null;
  private players: Map<string, PeerPlayer> = new Map();
  private roomCode: string = '';
  private hostName: string = '';
  private onPlayerJoined?: (players: { id: string; name: string }[]) => void;
  private onPlayerLeft?: (playerId: string) => void;
  private onMessage?: (playerId: string, message: ClientMessage) => void;
  private onReady?: (roomCode: string) => void;
  private onError?: (error: string) => void;

  constructor(options: {
    hostName: string;
    onPlayerJoined?: (players: { id: string; name: string }[]) => void;
    onPlayerLeft?: (playerId: string) => void;
    onMessage?: (playerId: string, message: ClientMessage) => void;
    onReady?: (roomCode: string) => void;
    onError?: (error: string) => void;
  }) {
    this.hostName = options.hostName;
    this.onPlayerJoined = options.onPlayerJoined;
    this.onPlayerLeft = options.onPlayerLeft;
    this.onMessage = options.onMessage;
    this.onReady = options.onReady;
    this.onError = options.onError;
  }

  /** Create the host peer and start listening for connections */
  async create(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.roomCode = generateRoomCode();
      const peerId = roomCodeToPeerId(this.roomCode);

      this.peer = new Peer(peerId, {
        debug: 0, // Minimal logging
      });

      this.peer.on('open', () => {
        this.onReady?.(this.roomCode);
        resolve(this.roomCode);
      });

      this.peer.on('connection', (conn) => {
        this.handleConnection(conn);
      });

      this.peer.on('error', (err) => {
        const errorMsg = err.type === 'unavailable-id'
          ? 'رمز الغرفة مستخدم بالفعل. حاول مرة أخرى.'
          : `خطأ في الاتصال: ${err.message}`;
        this.onError?.(errorMsg);
        reject(new Error(errorMsg));
      });
    });
  }

  private handleConnection(conn: DataConnection): void {
    conn.on('open', () => {
      // Wait for player to send their name
      conn.on('data', (data) => {
        const msg = data as Record<string, unknown>;

        if (msg.type === 'join' && typeof msg.name === 'string') {
          const name = msg.name as string;

          // Reject if game is full
          if (this.players.size + 1 >= MAX_PLAYERS) {
            conn.send({ type: 'error', message: 'الغرفة ممتلئة' });
            conn.close();
            return;
          }

          // Reject duplicate names
          const nameExists = name.toLowerCase() === this.hostName.toLowerCase() ||
            Array.from(this.players.values()).some(p => p.name.toLowerCase() === name.toLowerCase());
          if (nameExists) {
            conn.send({ type: 'error', message: 'هذا الاسم مستخدم بالفعل' });
            conn.close();
            return;
          }

          // New player joining
          const playerId = `player-${this.players.size + 1}`;
          const player: PeerPlayer = {
            id: playerId,
            name,
            connection: conn,
          };
          this.players.set(playerId, player);

          // Send assigned ID back to the player
          this.sendToPlayer(playerId, { type: 'assigned-id', playerId });

          // Notify all about player list
          const playerList = this.getPlayerList();
          this.onPlayerJoined?.(playerList);

          // Broadcast updated player list to all
          this.broadcast({ type: 'player-joined', players: playerList });
        } else {
          // Game message — find which player sent it
          const senderId = this.findPlayerByConnection(conn);
          if (senderId) {
            this.onMessage?.(senderId, msg as ClientMessage);
          }
        }
      });

      conn.on('close', () => {
        const playerId = this.findPlayerByConnection(conn);
        if (playerId) {
          this.players.delete(playerId);
          this.onPlayerLeft?.(playerId);
        }
      });
    });
  }

  private findPlayerByConnection(conn: DataConnection): string | undefined {
    for (const [id, player] of this.players) {
      if (player.connection === conn) return id;
    }
    return undefined;
  }

  /** Send a message to a specific player */
  sendToPlayer(playerId: string, message: HostMessage): void {
    const player = this.players.get(playerId);
    if (player?.connection.open) {
      player.connection.send(message);
    }
  }

  /** Broadcast a message to ALL connected players */
  broadcast(message: HostMessage): void {
    for (const player of this.players.values()) {
      if (player.connection.open) {
        player.connection.send(message);
      }
    }
  }

  /** Get the list of connected players (including host) */
  getPlayerList(): { id: string; name: string }[] {
    const list: { id: string; name: string }[] = [
      { id: 'player-0', name: this.hostName }, // Host is always player-0
    ];
    for (const player of this.players.values()) {
      list.push({ id: player.id, name: player.name });
    }
    return list;
  }

  /** Get all player names (including host) */
  getPlayerNames(): string[] {
    return this.getPlayerList().map(p => p.name);
  }

  getPlayerCount(): number {
    return this.players.size + 1; // +1 for host
  }

  getRoomCode(): string {
    return this.roomCode;
  }

  /** Destroy the peer and close all connections */
  destroy(): void {
    for (const player of this.players.values()) {
      player.connection.close();
    }
    this.players.clear();
    this.peer?.destroy();
    this.peer = null;
  }
}
