import { Packet, BufferSlot } from '../types';

/**
 * Splits a full string payload into packet chunks
 */
export function chunkMessage(message: string, packetCountTarget: number = 8): { seq: number; payload: string; checksum: string }[] {
  const text = message.trim() || 'QUANTUM_DATA_PACKET_STREAM_2026';
  const chunkLength = Math.max(1, Math.ceil(text.length / packetCountTarget));
  const chunks: { seq: number; payload: string; checksum: string }[] = [];

  let seq = 1;
  for (let i = 0; i < text.length; i += chunkLength) {
    const slice = text.slice(i, i + chunkLength);
    chunks.push({
      seq,
      payload: slice,
      checksum: generateChecksum(slice),
    });
    seq++;
  }

  return chunks;
}

/**
 * Generates a mock 16-bit hex checksum based on string characters
 */
export function generateChecksum(str: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0').toUpperCase();
  return `0x${hex.substring(0, 4)}`;
}

/**
 * Formats time as HH:MM:SS.mmm
 */
export function formatTimestamp(): string {
  const now = new Date();
  const hrs = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  const secs = String(now.getSeconds()).padStart(2, '0');
  const ms = String(now.getMilliseconds()).padStart(3, '0');
  return `${hrs}:${mins}:${secs}.${ms}`;
}

/**
 * Initialize reassembly buffer array
 */
export function initializeBuffer(total: number): BufferSlot[] {
  return Array.from({ length: total }, (_, i) => ({
    seq: i + 1,
    payload: null,
    received: false,
    isOutofOrder: false,
  }));
}
