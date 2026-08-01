import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CyberHeader } from './components/CyberHeader';
import { ControlPanel } from './components/ControlPanel';
import { NetworkCanvas } from './components/NetworkCanvas';
import { ReassemblyBuffer } from './components/ReassemblyBuffer';
import { MetricsAndConsole } from './components/MetricsAndConsole';
import { PacketInspectorModal } from './components/PacketInspectorModal';
import { 
  Packet, 
  SimulationConfig, 
  SimulationStats, 
  LogEntry, 
  BufferSlot, 
  NetworkNode 
} from './types';
import { chunkMessage, formatTimestamp, initializeBuffer } from './utils/helpers';

const DEFAULT_MESSAGE = "SECURE_QUANTUM_DATA_STREAM_2026";

export default function App() {
  // Config state
  const [config, setConfig] = useState<SimulationConfig>({
    isRunning: true,
    speedMultiplier: 1,
    protocol: 'TCP',
    packetLossRate: 0.15,
    baseDelayMs: 600,
    windowSize: 4,
    messagePayload: DEFAULT_MESSAGE,
    topology: 'SINGLE_ROUTER',
    corruptRate: 0,
  });

  // Chunks to transmit
  const [chunks, setChunks] = useState(() => chunkMessage(DEFAULT_MESSAGE, 8));
  
  // Packets in flight or queued
  const [packets, setPackets] = useState<Packet[]>([]);
  
  // Reassembly buffer slots
  const [bufferSlots, setBufferSlots] = useState<BufferSlot[]>(() =>
    initializeBuffer(8)
  );

  // TCP Sliding window trackers
  const [baseSeq, setBaseSeq] = useState(1);
  const [nextSeqNum, setNextSeqNum] = useState(1);

  // Inspector modal target
  const [inspectedPacket, setInspectedPacket] = useState<Packet | null>(null);

  // Simulation Stats
  const [stats, setStats] = useState<SimulationStats>({
    totalSent: 0,
    totalDelivered: 0,
    totalAcked: 0,
    totalLost: 0,
    totalRetransmitted: 0,
    avgRttMs: 320,
    throughputBps: 1024,
    startTime: null,
  });

  // Log terminal entries
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Add Log Helper
  const addLog = useCallback((type: LogEntry['type'], message: string, seq?: number) => {
    const newEntry: LogEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: formatTimestamp(),
      type,
      message,
      seq,
    };
    setLogs((prev) => [...prev.slice(-100), newEntry]);
  }, []);

  // Compute Node Layout based on Topology
  const getNodesForTopology = useCallback((): NetworkNode[] => {
    if (config.topology === 'DIRECT') {
      return [
        { id: 'sender', label: 'CLIENT', sublabel: '192.168.1.100', type: 'SENDER', x: 12, y: 50, status: 'ONLINE' },
        { id: 'receiver', label: 'SERVER', sublabel: '10.0.0.250', type: 'RECEIVER', x: 88, y: 50, status: 'ONLINE' },
      ];
    } else if (config.topology === 'SINGLE_ROUTER') {
      return [
        { id: 'sender', label: 'CLIENT', sublabel: '192.168.1.100', type: 'SENDER', x: 12, y: 50, status: 'ONLINE' },
        { id: 'r1', label: 'CORE ROUTER', sublabel: '10.0.0.1', type: 'ROUTER', x: 50, y: 50, status: 'ONLINE' },
        { id: 'receiver', label: 'SERVER', sublabel: '10.0.0.250', type: 'RECEIVER', x: 88, y: 50, status: 'ONLINE' },
      ];
    } else {
      // Multi-Hop Grid
      return [
        { id: 'sender', label: 'CLIENT', sublabel: '192.168.1.100', type: 'SENDER', x: 12, y: 50, status: 'ONLINE' },
        { id: 'r1', label: 'ALPHA HOP', sublabel: '10.0.1.1', type: 'ROUTER', x: 38, y: 35, status: 'ONLINE' },
        { id: 'r2', label: 'BETA HOP', sublabel: '10.0.2.1', type: 'ROUTER', x: 62, y: 65, status: 'ONLINE' },
        { id: 'receiver', label: 'SERVER', sublabel: '10.0.0.250', type: 'RECEIVER', x: 88, y: 50, status: 'ONLINE' },
      ];
    }
  }, [config.topology]);

  const nodes = getNodesForTopology();

  // Reset / Re-initialize Simulation
  const handleResetSimulation = useCallback((newMessage?: string) => {
    const messageToUse = newMessage !== undefined ? newMessage : config.messagePayload;
    const newChunks = chunkMessage(messageToUse, 8);
    setChunks(newChunks);
    setPackets([]);
    setBufferSlots(initializeBuffer(newChunks.length));
    setBaseSeq(1);
    setNextSeqNum(1);
    setStats({
      totalSent: 0,
      totalDelivered: 0,
      totalAcked: 0,
      totalLost: 0,
      totalRetransmitted: 0,
      avgRttMs: Math.round(config.baseDelayMs * 0.8),
      throughputBps: 1024,
      startTime: Date.now(),
    });
    setLogs([]);
    addLog('INFO', `Simulation initialized with payload "${messageToUse}" (${newChunks.length} packets).`);
  }, [config.messagePayload, config.baseDelayMs, addLog]);

  // Handle Preset Selection
  const handleSelectPreset = (preset: 'ideal' | 'congestion' | 'chaos' | 'udp_stream') => {
    if (preset === 'ideal') {
      setConfig((prev) => ({
        ...prev,
        protocol: 'TCP',
        packetLossRate: 0,
        baseDelayMs: 400,
        windowSize: 4,
        topology: 'DIRECT',
        speedMultiplier: 1,
      }));
      addLog('INFO', 'Loaded PRESET: Ideal P2P Network (0% loss, low delay)');
    } else if (preset === 'congestion') {
      setConfig((prev) => ({
        ...prev,
        protocol: 'TCP',
        packetLossRate: 0.25,
        baseDelayMs: 1000,
        windowSize: 3,
        topology: 'SINGLE_ROUTER',
        speedMultiplier: 1,
      }));
      addLog('INFO', 'Loaded PRESET: High Congestion Network (25% loss, 1000ms delay)');
    } else if (preset === 'chaos') {
      setConfig((prev) => ({
        ...prev,
        protocol: 'TCP',
        packetLossRate: 0.50,
        baseDelayMs: 800,
        windowSize: 5,
        topology: 'MULTI_HOP',
        speedMultiplier: 1.5,
      }));
      addLog('INFO', 'Loaded PRESET: Chaos Mode (50% loss, multi-hop mesh)');
    } else if (preset === 'udp_stream') {
      setConfig((prev) => ({
        ...prev,
        protocol: 'UDP',
        packetLossRate: 0.20,
        baseDelayMs: 500,
        windowSize: 4,
        topology: 'SINGLE_ROUTER',
        speedMultiplier: 1,
      }));
      addLog('INFO', 'Loaded PRESET: UDP Fast Stream (Unreliable 20% loss)');
    }
  };

  // Dispatch Packet Function
  const dispatchPacket = useCallback((seqToDispatch: number) => {
    const chunk = chunks.find((c) => c.seq === seqToDispatch);
    if (!chunk) return;

    const newPacket: Packet = {
      id: Math.random().toString(36).substring(2, 9),
      seq: chunk.seq,
      totalPackets: chunks.length,
      payload: chunk.payload,
      checksum: chunk.checksum,
      status: 'IN_FLIGHT_DATA',
      progress: 0,
      direction: 'FORWARD',
      retryCount: 0,
      sentTimeMs: Date.now(),
      routeIndex: 0,
      sizeBytes: 64,
      ttl: 64,
    };

    setPackets((prev) => [...prev, newPacket]);
    setStats((s) => ({ ...s, totalSent: s.totalSent + 1 }));
    addLog('TX', `Dispatched Packet #${chunk.seq} (Payload: "${chunk.payload}")`, chunk.seq);
  }, [chunks, addLog]);

  // Main Simulation Loop / Tick
  useEffect(() => {
    if (!config.isRunning) return;

    const intervalMs = 30 / config.speedMultiplier;

    const timer = setInterval(() => {
      // 1. Dispatch new packets according to TCP Sliding Window or UDP stream
      if (config.protocol === 'TCP') {
        if (nextSeqNum < baseSeq + config.windowSize && nextSeqNum <= chunks.length) {
          // Check if seq is already in flight
          const inFlight = packets.some((p) => p.seq === nextSeqNum && p.direction === 'FORWARD' && p.status !== 'LOST');
          if (!inFlight) {
            dispatchPacket(nextSeqNum);
            setNextSeqNum((n) => n + 1);
          }
        }
      } else {
        // UDP Mode: Fire all sequentially without waiting for ACK
        if (nextSeqNum <= chunks.length) {
          const inFlight = packets.some((p) => p.seq === nextSeqNum && p.direction === 'FORWARD' && p.status !== 'LOST');
          if (!inFlight) {
            dispatchPacket(nextSeqNum);
            setNextSeqNum((n) => n + 1);
          }
        }
      }

      // 2. Advance In-Flight Packets
      setPackets((prevPackets) => {
        const nextPackets: Packet[] = [];

        prevPackets.forEach((p) => {
          if (p.status === 'LOST') {
            // Keep lost packets briefly for visual pulse then remove
            if (p.progress < 105) {
              nextPackets.push({ ...p, progress: p.progress + 2 });
            }
            return;
          }

          // Speed step proportional to baseDelayMs
          const progressStep = (3000 / config.baseDelayMs) * config.speedMultiplier;
          const newProgress = p.progress + progressStep;

          // Compute interpolated canvas positions (x, y)
          const currNodes = getNodesForTopology();
          let x = 10;
          let y = 50;

          const sNode = currNodes[0];
          const rNode = currNodes[currNodes.length - 1];

          if (currNodes.length === 2) {
            // Direct Link
            const start = p.direction === 'FORWARD' ? sNode : rNode;
            const end = p.direction === 'FORWARD' ? rNode : sNode;
            x = start.x + (end.x - start.x) * (newProgress / 100);
            y = start.y + (end.y - start.y) * (newProgress / 100);
          } else if (currNodes.length === 3) {
            // Single Router
            const r1 = currNodes[1];
            if (p.direction === 'FORWARD') {
              if (newProgress <= 50) {
                const norm = newProgress / 50;
                x = sNode.x + (r1.x - sNode.x) * norm;
                y = sNode.y + (r1.y - sNode.y) * norm;
              } else {
                const norm = (newProgress - 50) / 50;
                x = r1.x + (rNode.x - r1.x) * norm;
                y = r1.y + (rNode.y - r1.y) * norm;
              }
            } else {
              // ACK Reverse
              if (newProgress <= 50) {
                const norm = newProgress / 50;
                x = rNode.x + (r1.x - rNode.x) * norm;
                y = rNode.y + (r1.y - rNode.y) * norm;
              } else {
                const norm = (newProgress - 50) / 50;
                x = r1.x + (sNode.x - r1.x) * norm;
                y = r1.y + (sNode.y - r1.y) * norm;
              }
            }
          } else {
            // Multi-Hop 4 nodes
            const r1 = currNodes[1];
            const r2 = currNodes[2];
            if (p.direction === 'FORWARD') {
              if (newProgress <= 33) {
                const norm = newProgress / 33;
                x = sNode.x + (r1.x - sNode.x) * norm;
                y = sNode.y + (r1.y - sNode.y) * norm;
              } else if (newProgress <= 66) {
                const norm = (newProgress - 33) / 33;
                x = r1.x + (r2.x - r1.x) * norm;
                y = r1.y + (r2.y - r1.y) * norm;
              } else {
                const norm = (newProgress - 66) / 34;
                x = r2.x + (rNode.x - r2.x) * norm;
                y = r2.y + (rNode.y - r2.y) * norm;
              }
            } else {
              // ACK Reverse
              if (newProgress <= 33) {
                const norm = newProgress / 33;
                x = rNode.x + (r2.x - rNode.x) * norm;
                y = rNode.y + (r2.y - rNode.y) * norm;
              } else if (newProgress <= 66) {
                const norm = (newProgress - 33) / 33;
                x = r2.x + (r1.x - r2.x) * norm;
                y = r2.y + (r1.y - r2.y) * norm;
              } else {
                const norm = (newProgress - 66) / 34;
                x = r1.x + (sNode.x - r1.x) * norm;
                y = r1.y + (sNode.y - r1.y) * norm;
              }
            }
          }

          // Check for stochastic Packet Loss mid-way
          if (
            p.direction === 'FORWARD' &&
            p.status === 'IN_FLIGHT_DATA' &&
            newProgress > 45 &&
            newProgress < 55 &&
            Math.random() < config.packetLossRate * 0.15
          ) {
            addLog('LOSS', `Packet #${p.seq} DROPPED due to network noise/congestion!`, p.seq);
            setStats((s) => ({ ...s, totalLost: s.totalLost + 1 }));
            nextPackets.push({ ...p, status: 'LOST', x, y });
            return;
          }

          // Packet Arrived at Destination Node (100% progress)
          if (newProgress >= 100) {
            if (p.direction === 'FORWARD') {
              // DATA Packet Arrived at Receiver!
              addLog('RX', `Receiver received Packet #${p.seq} ("${p.payload}")`, p.seq);
              setStats((s) => ({ ...s, totalDelivered: s.totalDelivered + 1 }));

              // Update Receiver Buffer
              setBufferSlots((prev) => {
                const nextSlots = [...prev];
                const slotIndex = nextSlots.findIndex((s) => s.seq === p.seq);
                if (slotIndex !== -1) {
                  const highestReceivedBefore = nextSlots.filter((s) => s.received).map((s) => s.seq);
                  const isOOO = highestReceivedBefore.length > 0 && Math.max(...highestReceivedBefore) > p.seq;

                  nextSlots[slotIndex] = {
                    ...nextSlots[slotIndex],
                    payload: p.payload,
                    received: true,
                    isOutofOrder: isOOO,
                  };
                }
                return nextSlots;
              });

              // If TCP, trigger ACK Packet back to Sender
              if (config.protocol === 'TCP') {
                nextPackets.push({
                  id: Math.random().toString(36).substring(2, 9),
                  seq: p.seq,
                  ackSeq: p.seq,
                  totalPackets: p.totalPackets,
                  payload: `ACK_${p.seq}`,
                  checksum: p.checksum,
                  status: 'IN_FLIGHT_ACK',
                  progress: 0,
                  direction: 'ACK',
                  retryCount: p.retryCount,
                  sentTimeMs: Date.now(),
                  routeIndex: 0,
                  sizeBytes: 32,
                  ttl: 64,
                });
              }
            } else {
              // ACK Packet Arrived back at Sender!
              addLog('ACK', `Sender received ACK #${p.ackSeq}`, p.ackSeq);
              setStats((s) => ({ ...s, totalAcked: s.totalAcked + 1 }));

              // Slide TCP Window
              setBaseSeq((prevBase) => {
                if (p.ackSeq === prevBase) {
                  return prevBase + 1;
                }
                return Math.max(prevBase, (p.ackSeq || 1) + 1);
              });
            }
          } else {
            // Continue traveling
            nextPackets.push({ ...p, progress: newProgress, x, y });
          }
        });

        return nextPackets;
      });

      // 3. TCP Timeout & Retransmission Check
      if (config.protocol === 'TCP') {
        const timeoutMs = config.baseDelayMs * 2.5;
        const now = Date.now();

        // Check if packets in baseSeq haven't received ACK and no data packet is currently in flight for baseSeq
        const baseChunk = chunks.find((c) => c.seq === baseSeq);
        if (baseChunk) {
          const isBaseSlotReceived = bufferSlots.find((s) => s.seq === baseSeq)?.received;
          const isBaseInFlight = packets.some((p) => p.seq === baseSeq && p.status !== 'LOST');

          if (!isBaseSlotReceived && !isBaseInFlight) {
            // Retransmit baseSeq
            addLog('RETRANSMIT', `TIMEOUT! Retransmitting Packet #${baseSeq}...`, baseSeq);
            setStats((s) => ({ ...s, totalRetransmitted: s.totalRetransmitted + 1 }));

            const retransmitPkt: Packet = {
              id: Math.random().toString(36).substring(2, 9),
              seq: baseChunk.seq,
              totalPackets: chunks.length,
              payload: baseChunk.payload,
              checksum: baseChunk.checksum,
              status: 'RETRANSMITTING',
              progress: 0,
              direction: 'FORWARD',
              retryCount: 1,
              sentTimeMs: now,
              routeIndex: 0,
              sizeBytes: 64,
              ttl: 64,
            };

            setPackets((prev) => [...prev, retransmitPkt]);
          }
        }
      }

    }, intervalMs);

    return () => clearInterval(timer);
  }, [
    config,
    chunks,
    baseSeq,
    nextSeqNum,
    bufferSlots,
    packets,
    dispatchPacket,
    addLog,
    getNodesForTopology,
  ]);

  // Compute Reassembled Text String
  const reassembledText = bufferSlots
    .filter((s) => s.received && s.payload !== null)
    .sort((a, b) => a.seq - b.seq)
    .map((s) => s.payload)
    .join('');

  const receivedCount = bufferSlots.filter((s) => s.received).length;
  const isComplete = receivedCount === chunks.length && chunks.length > 0;

  // Log completion once
  const completedLoggedRef = useRef(false);
  useEffect(() => {
    if (isComplete && !completedLoggedRef.current) {
      completedLoggedRef.current = true;
      addLog('COMPLETE', `SUCCESS! All ${chunks.length} packets reassembled with 100% integrity.`);
    } else if (!isComplete) {
      completedLoggedRef.current = false;
    }
  }, [isComplete, chunks.length, addLog]);

  // Manual Drop Next Packet
  const handleForceDropNext = () => {
    const inFlight = packets.find((p) => p.status === 'IN_FLIGHT_DATA');
    if (inFlight) {
      setPackets((prev) =>
        prev.map((p) => (p.id === inFlight.id ? { ...p, status: 'LOST' } : p))
      );
      setStats((s) => ({ ...s, totalLost: s.totalLost + 1 }));
      addLog('DROP_CLICK', `MANUAL INTERCEPT: Packet #${inFlight.seq} destroyed by user!`, inFlight.seq);
    } else {
      addLog('INFO', 'No data packet currently in flight to drop.');
    }
  };

  // Click specific packet to drop
  const handleDropPacketClick = (packetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = packets.find((p) => p.id === packetId);
    if (target) {
      setPackets((prev) =>
        prev.map((p) => (p.id === packetId ? { ...p, status: 'LOST' } : p))
      );
      setStats((s) => ({ ...s, totalLost: s.totalLost + 1 }));
      addLog('DROP_CLICK', `USER DESTROYED Packet #${target.seq} mid-air!`, target.seq);
    }
  };

  // Initial load
  useEffect(() => {
    handleResetSimulation();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Top Header Controls */}
      <CyberHeader
        config={config}
        onChangeConfig={(updates) => setConfig((prev) => ({ ...prev, ...updates }))}
        onPlay={() => setConfig((p) => ({ ...p, isRunning: true }))}
        onPause={() => setConfig((p) => ({ ...p, isRunning: false }))}
        onStep={() => {
          setConfig((p) => ({ ...p, isRunning: false }));
          // Advance single frame
        }}
        onReset={() => handleResetSimulation()}
        onSendNewMessage={() => handleResetSimulation()}
        activePacketsCount={packets.filter((p) => p.status !== 'LOST').length}
        onSelectPreset={handleSelectPreset}
      />

      {/* Main Body Dashboard Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 space-y-4">
        
        {/* Upper Visual Layout: Interactive Canvas + Control Panel Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          
          {/* Main Visualizer Canvas (3 Cols) */}
          <div className="lg:col-span-3">
            <NetworkCanvas
              packets={packets}
              nodes={nodes}
              config={config}
              onPacketClick={(pkt) => setInspectedPacket(pkt)}
              onDropPacketClick={handleDropPacketClick}
              selectedPacketId={inspectedPacket?.id || null}
              senderQueueSeqList={chunks.map((c) => c.seq)}
              slidingWindowRange={[baseSeq, Math.min(chunks.length, baseSeq + config.windowSize - 1)]}
            />
          </div>

          {/* Real-time Tuning Controls Sidebar (1 Col) */}
          <div className="lg:col-span-1">
            <ControlPanel
              config={config}
              onChangeConfig={(updates) => setConfig((prev) => ({ ...prev, ...updates }))}
              onForceDropNext={handleForceDropNext}
              onSendCustomMessage={(msg) => {
                setConfig((p) => ({ ...p, messagePayload: msg }));
                handleResetSimulation(msg);
              }}
            />
          </div>

        </div>

        {/* Receiver Reassembly Buffer Grid */}
        <ReassemblyBuffer
          bufferSlots={bufferSlots}
          reassembledText={reassembledText}
          totalPacketsCount={chunks.length}
          isComplete={isComplete}
          receivedCount={receivedCount}
        />

        {/* Lower Metrics & Cyber Event Console */}
        <MetricsAndConsole
          stats={stats}
          logs={logs}
          onClearLogs={() => setLogs([])}
        />

      </main>

      {/* Detailed Packet Inspector Modal */}
      <PacketInspectorModal
        packet={inspectedPacket}
        onClose={() => setInspectedPacket(null)}
        onDropPacket={(id) => {
          const target = packets.find((p) => p.id === id);
          if (target) {
            setPackets((prev) =>
              prev.map((p) => (p.id === id ? { ...p, status: 'LOST' } : p))
            );
            setStats((s) => ({ ...s, totalLost: s.totalLost + 1 }));
            addLog('DROP_CLICK', `INSPECTED & DESTROYED Packet #${target.seq}`, target.seq);
          }
        }}
      />

    </div>
  );
}
