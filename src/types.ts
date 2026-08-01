export type ProtocolMode = 'TCP' | 'UDP';

export type PacketStatus = 
  | 'QUEUED' 
  | 'IN_FLIGHT_DATA' 
  | 'IN_FLIGHT_ACK' 
  | 'RECEIVED' 
  | 'LOST' 
  | 'RETRANSMITTING' 
  | 'TIMEOUT'
  | 'CORRUPTED';

export interface Packet {
  id: string;
  seq: number;
  totalPackets: number;
  payload: string;
  checksum: string;
  status: PacketStatus;
  progress: number; // 0 to 100 along path
  direction: 'FORWARD' | 'ACK';
  retryCount: number;
  sentTimeMs: number;
  ackSeq?: number; // for ACK packets
  routeIndex: number; // current route segment if multi-hop
  x?: number; // computed canvas x position
  y?: number; // computed canvas y position
  sizeBytes: number;
  ttl: number; // Time To Live hops remaining
}

export type NetworkTopology = 'DIRECT' | 'SINGLE_ROUTER' | 'MULTI_HOP';

export interface NetworkNode {
  id: string;
  label: string;
  sublabel: string;
  type: 'SENDER' | 'ROUTER' | 'RECEIVER';
  x: number; // % from left
  y: number; // % from top
  status: 'ONLINE' | 'BUSY' | 'CONGESTED';
}

export interface SimulationConfig {
  isRunning: boolean;
  speedMultiplier: number; // 0.25, 0.5, 1, 2, 4
  protocol: ProtocolMode;
  packetLossRate: number; // 0 to 1
  baseDelayMs: number; // e.g. 800ms
  windowSize: number; // TCP sliding window size (1 to 8)
  messagePayload: string;
  topology: NetworkTopology;
  corruptRate: number; // 0 to 0.5
}

export interface SimulationStats {
  totalSent: number;
  totalDelivered: number;
  totalAcked: number;
  totalLost: number;
  totalRetransmitted: number;
  avgRttMs: number;
  throughputBps: number;
  startTime: number | null;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'TX' | 'RX' | 'ACK' | 'LOSS' | 'RETRANSMIT' | 'INFO' | 'COMPLETE' | 'DROP_CLICK';
  message: string;
  seq?: number;
}

export interface BufferSlot {
  seq: number;
  payload: string | null;
  received: boolean;
  isOutofOrder?: boolean;
}
