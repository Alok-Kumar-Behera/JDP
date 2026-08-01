import React from 'react';
import { 
  Server, 
  Laptop, 
  Cpu, 
  XOctagon, 
  CheckCircle2, 
  AlertOctagon, 
  RefreshCw,
  Info,
  Shield,
  Zap,
  ArrowRight
} from 'lucide-react';
import { Packet, NetworkNode, SimulationConfig } from '../types';

interface NetworkCanvasProps {
  packets: Packet[];
  nodes: NetworkNode[];
  config: SimulationConfig;
  onPacketClick: (packet: Packet) => void;
  onDropPacketClick: (packetId: string, e: React.MouseEvent) => void;
  selectedPacketId: string | null;
  senderQueueSeqList: number[];
  slidingWindowRange: [number, number]; // [minSeq, maxSeq]
}

export const NetworkCanvas: React.FC<NetworkCanvasProps> = ({
  packets,
  nodes,
  config,
  onPacketClick,
  onDropPacketClick,
  selectedPacketId,
  senderQueueSeqList,
  slidingWindowRange,
}) => {
  // Map node positions
  const senderNode = nodes.find((n) => n.type === 'SENDER') || { x: 10, y: 50, label: 'CLIENT NODE' };
  const receiverNode = nodes.find((n) => n.type === 'RECEIVER') || { x: 90, y: 50, label: 'SERVER NODE' };
  const routerNodes = nodes.filter((n) => n.type === 'ROUTER');

  return (
    <div className="relative w-full h-[460px] bg-slate-950 rounded-2xl border border-cyan-500/30 overflow-hidden bg-grid-cyber shadow-2xl flex flex-col justify-between p-4">
      
      {/* Background Cyber Overlay & Scanline */}
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-purple-500/5 pointer-events-none" />
      <div className="absolute inset-x-0 h-1 bg-cyan-400/20 animate-scanline pointer-events-none" />

      {/* Top Topology Indicator Banner */}
      <div className="relative z-10 flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-cyan-300 font-bold tracking-wider">
            CANVAS TOPOLOGY: {config.topology.replace('_', ' ')}
          </span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1 text-cyan-400">
            <span className="w-3 h-3 rounded-full bg-cyan-500/30 border border-cyan-400 flex items-center justify-center text-[8px] font-bold">D</span>
            Data Packet (→)
          </span>
          {config.protocol === 'TCP' && (
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-3 h-3 rounded-full bg-emerald-500/30 border border-emerald-400 flex items-center justify-center text-[8px] font-bold">A</span>
              ACK Packet (←)
            </span>
          )}
          <span className="flex items-center gap-1 text-rose-400">
            <XOctagon className="w-3.5 h-3.5" /> Click Packet to Destroy
          </span>
        </div>
      </div>

      {/* SVG Network Connections & Fiber Cable Lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <defs>
          <linearGradient id="fiberGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#00ff80" stopOpacity="0.6" />
          </linearGradient>
          
          <linearGradient id="ackGrad" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#00ff80" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.5" />
          </linearGradient>

          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Draw Connection Links */}
        {routerNodes.length === 0 ? (
          /* Direct Link */
          <>
            <line
              x1={`${senderNode.x}%`}
              y1={`${senderNode.y}%`}
              x2={`${receiverNode.x}%`}
              y2={`${receiverNode.y}%`}
              stroke="url(#fiberGrad)"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#glow)"
            />
            {/* ACK Reverse Link */}
            <line
              x1={`${senderNode.x}%`}
              y1={`${senderNode.y + 6}%`}
              x2={`${receiverNode.x}%`}
              y2={`${receiverNode.y + 6}%`}
              stroke="url(#ackGrad)"
              strokeWidth="2"
              strokeDasharray="4 4"
              opacity="0.4"
            />
          </>
        ) : routerNodes.length === 1 ? (
          /* Single Router Link */
          <>
            <line
              x1={`${senderNode.x}%`}
              y1={`${senderNode.y}%`}
              x2={`${routerNodes[0].x}%`}
              y2={`${routerNodes[0].y}%`}
              stroke="url(#fiberGrad)"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#glow)"
            />
            <line
              x1={`${routerNodes[0].x}%`}
              y1={`${routerNodes[0].y}%`}
              x2={`${receiverNode.x}%`}
              y2={`${receiverNode.y}%`}
              stroke="url(#fiberGrad)"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#glow)"
            />
          </>
        ) : (
          /* Multi-Hop Mesh Links */
          routerNodes.map((r, i) => (
            <React.Fragment key={r.id}>
              {i === 0 && (
                <line
                  x1={`${senderNode.x}%`}
                  y1={`${senderNode.y}%`}
                  x2={`${r.x}%`}
                  y2={`${r.y}%`}
                  stroke="url(#fiberGrad)"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
              )}
              {i < routerNodes.length - 1 && (
                <line
                  x1={`${r.x}%`}
                  y1={`${r.y}%`}
                  x2={`${routerNodes[i + 1].x}%`}
                  y2={`${routerNodes[i + 1].y}%`}
                  stroke="url(#fiberGrad)"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
              )}
              {i === routerNodes.length - 1 && (
                <line
                  x1={`${r.x}%`}
                  y1={`${r.y}%`}
                  x2={`${receiverNode.x}%`}
                  y2={`${receiverNode.y}%`}
                  stroke="url(#fiberGrad)"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
              )}
            </React.Fragment>
          ))
        )}
      </svg>

      {/* Nodes Layer */}
      <div className="absolute inset-0 pointer-events-none z-10">
        
        {/* Sender Node */}
        <div
          style={{ left: `${senderNode.x}%`, top: `${senderNode.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-auto group"
        >
          <div className="relative w-20 h-20 rounded-2xl bg-slate-900 border-2 border-cyan-400/80 flex flex-col items-center justify-center p-2 glow-cyan transition-all group-hover:scale-105">
            <Laptop className="w-8 h-8 text-cyan-400 mb-1" />
            <span className="text-[10px] font-mono font-bold text-cyan-200">CLIENT (Tx)</span>
            <span className="text-[8px] font-mono text-cyan-500">192.168.1.100</span>
          </div>

          {/* TCP Sliding Window Display Indicator */}
          {config.protocol === 'TCP' && (
            <div className="mt-2 bg-slate-900/90 border border-cyan-500/40 rounded-lg p-1.5 text-[9px] font-mono text-cyan-300 flex flex-col items-center shadow-lg">
              <span className="text-[8px] text-slate-400">SLIDING WINDOW</span>
              <span className="font-bold text-cyan-400">
                [{slidingWindowRange[0]} ... {slidingWindowRange[1]}]
              </span>
            </div>
          )}
        </div>

        {/* Router Nodes */}
        {routerNodes.map((router) => (
          <div
            key={router.id}
            style={{ left: `${router.x}%`, top: `${router.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-auto"
          >
            <div className="w-16 h-16 rounded-full bg-slate-900 border-2 border-purple-500/80 flex flex-col items-center justify-center p-2 shadow-lg shadow-purple-950/50 glow-magenta">
              <Cpu className="w-6 h-6 text-purple-400 animate-pulse" />
              <span className="text-[9px] font-mono font-bold text-purple-200 mt-0.5">{router.label}</span>
            </div>
            <span className="text-[9px] font-mono text-purple-400/80 mt-1 bg-slate-900/80 px-1.5 py-0.5 rounded border border-purple-800/40">
              {config.packetLossRate > 0.3 ? 'HEAVY TRAFFIC' : 'ROUTING OK'}
            </span>
          </div>
        ))}

        {/* Receiver Node */}
        <div
          style={{ left: `${receiverNode.x}%`, top: `${receiverNode.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-auto group"
        >
          <div className="w-20 h-20 rounded-2xl bg-slate-900 border-2 border-emerald-400/80 flex flex-col items-center justify-center p-2 glow-emerald transition-all group-hover:scale-105">
            <Server className="w-8 h-8 text-emerald-400 mb-1" />
            <span className="text-[10px] font-mono font-bold text-emerald-200">SERVER (Rx)</span>
            <span className="text-[8px] font-mono text-emerald-500">10.0.0.250</span>
          </div>
        </div>

      </div>

      {/* Dynamic Moving Packets Layer */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        {packets.map((packet) => {
          if (packet.x === undefined || packet.y === undefined) return null;

          const isSelected = selectedPacketId === packet.id;
          const isAck = packet.direction === 'ACK';
          const isRetransmit = packet.status === 'RETRANSMITTING';
          const isLost = packet.status === 'LOST';

          return (
            <div
              key={packet.id}
              style={{
                left: `${packet.x}%`,
                top: `${packet.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              onClick={(e) => {
                e.stopPropagation();
                onPacketClick(packet);
              }}
              className={`absolute cursor-pointer pointer-events-auto transition-transform duration-75 group ${
                isLost ? 'animate-ping opacity-75' : ''
              }`}
            >
              {/* Packet Body Badge */}
              <div
                className={`relative px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 shadow-2xl transition-all ${
                  isLost
                    ? 'bg-rose-950/90 border-rose-500 text-rose-200 scale-110 glow-amber'
                    : isAck
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 glow-emerald'
                    : isRetransmit
                    ? 'bg-amber-950/90 border-amber-400 text-amber-200 glow-amber'
                    : 'bg-cyan-950/90 border-cyan-400 text-cyan-100 glow-cyan-sm hover:scale-110'
                } ${isSelected ? 'ring-2 ring-white scale-125 z-30' : ''}`}
              >
                {/* Packet Icon */}
                {isLost ? (
                  <AlertOctagon className="w-3.5 h-3.5 text-rose-400 animate-spin" />
                ) : isAck ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : isRetransmit ? (
                  <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                ) : (
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                )}

                {/* Packet Text Info */}
                <div className="flex flex-col font-mono text-[10px] leading-tight">
                  <span className="font-bold flex items-center gap-1">
                    {isAck ? `ACK #${packet.ackSeq}` : `SEQ #${packet.seq}`}
                    {packet.retryCount > 0 && (
                      <span className="text-[8px] bg-amber-500 text-slate-950 font-black px-1 rounded-full">
                        R{packet.retryCount}
                      </span>
                    )}
                  </span>
                  {!isAck && (
                    <span className="text-[8px] opacity-80 font-semibold truncate max-w-[50px]">
                      "{packet.payload}"
                    </span>
                  )}
                </div>

                {/* Quick Destroy / Drop Button on Hover */}
                {!isLost && (
                  <button
                    onClick={(e) => onDropPacketClick(packet.id, e)}
                    className="opacity-0 group-hover:opacity-100 ml-1 p-0.5 bg-rose-600 hover:bg-rose-500 text-white rounded transition-opacity"
                    title="Simulate Instant Packet Loss"
                  >
                    <XOctagon className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Trail Glow Line */}
              <div
                className={`absolute top-1/2 -translate-y-1/2 w-8 h-1 -z-10 rounded-full blur-sm ${
                  isAck ? 'right-full bg-emerald-400/60' : 'left-full bg-cyan-400/60'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Bottom Status Bar Info */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-800/80 pt-2 mt-auto">
        <div className="flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-cyan-400" />
          <span>Interactive Canvas: Click packets to view hex metadata or destroy in flight.</span>
        </div>
        <div className="text-cyan-400/80 font-semibold">
          MODE: <span className="text-white">{config.protocol}</span> | DELAY: <span className="text-amber-300">{config.baseDelayMs}ms</span>
        </div>
      </div>

    </div>
  );
};
