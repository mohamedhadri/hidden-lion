import Peer, { DataConnection } from 'peerjs';
import { roomCodeToPeerId } from './roomCodes';
import { ClientMessage, HostMessage } from './events';

/**
 * PeerClient — connects to a PeerHost and communicates with the game.
 */
export class PeerClient {
  private peer: Peer | null = null;
  private connection: DataConnection | null = null;
  private playerId: string = '';
  private onMessage?: (message: HostMessage) => void;
  private onConnected?: () => void;
  private onDisconnected?: () => void;
  private onError?: (error: string) => void;

  constructor(options: {
    onMessage?: (message: HostMessage) => void;
    onConnected?: () => void;
    onDisconnected?: () => void;
    onError?: (error: string) => void;
  }) {
    this.onMessage = options.onMessage;
    this.onConnected = options.onConnected;
    this.onDisconnected = options.onDisconnected;
    this.onError = options.onError;
  }

  /** Connect to a host using room code */
  async connect(roomCode: string, playerName: string): Promise<void> {
    return new Promise((resolve, reject) => {
      let resolved = false;

      const settle = (action: 'resolve' | 'reject', error?: Error) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(timeoutId);
        if (action === 'resolve') resolve();
        else reject(error);
      };

      this.peer = new Peer({
        debug: 0,
      });

      this.peer.on('open', () => {
        const hostPeerId = roomCodeToPeerId(roomCode);
        this.connection = this.peer!.connect(hostPeerId, {
          reliable: true,
        });

        this.connection.on('open', () => {
          // Send join message with player name
          this.connection!.send({ type: 'join', name: playerName });

          this.connection!.on('data', (data) => {
            const msg = data as HostMessage;

            // Capture assigned player ID
            if (msg.type === 'assigned-id') {
              this.playerId = msg.playerId;
            }

            this.onMessage?.(msg);
          });

          this.onConnected?.();
          settle('resolve');
        });

        this.connection.on('close', () => {
          this.onDisconnected?.();
        });

        this.connection.on('error', (err) => {
          this.onError?.(`خطأ في الاتصال: ${err.message}`);
          settle('reject', new Error(err.message));
        });
      });

      this.peer.on('error', (err) => {
        const errorMsg = err.type === 'peer-unavailable'
          ? 'الغرفة غير موجودة. تأكد من رمز الغرفة.'
          : `خطأ: ${err.message}`;
        this.onError?.(errorMsg);
        settle('reject', new Error(errorMsg));
      });

      // Timeout after 10 seconds
      const timeoutId = setTimeout(() => {
        if (!resolved) {
          this.disconnect();
          this.onError?.('انتهت مهلة الاتصال. تأكد من رمز الغرفة.');
          settle('reject', new Error('Connection timeout'));
        }
      }, 10000);
    });
  }

  /** Send a message to the host */
  send(message: ClientMessage): void {
    if (this.connection?.open) {
      this.connection.send(message);
    }
  }

  getPlayerId(): string {
    return this.playerId;
  }

  isConnected(): boolean {
    return this.connection?.open ?? false;
  }

  /** Disconnect from the host */
  disconnect(): void {
    this.connection?.close();
    this.peer?.destroy();
    this.peer = null;
    this.connection = null;
  }
}
