/**
 * Generate and decode readable room codes from PeerJS peer IDs.
 *
 * Room codes are short, easy-to-share strings like "LION-A3X9"
 * that map to PeerJS peer IDs for connection.
 */

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // No I/O/0/1 to avoid confusion
const PREFIX = 'hidden-lion-';

/** Generate a random room code (e.g., "A3X9K7") */
export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

/** Convert room code to PeerJS peer ID */
export function roomCodeToPeerId(code: string): string {
  return `${PREFIX}${code.toUpperCase()}`;
}

/** Extract room code from PeerJS peer ID */
export function peerIdToRoomCode(peerId: string): string {
  return peerId.replace(PREFIX, '');
}

/** Validate a room code format */
export function isValidRoomCode(code: string): boolean {
  if (code.length !== 6) return false;
  return [...code.toUpperCase()].every(c => CHARS.includes(c));
}
