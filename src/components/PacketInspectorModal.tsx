import React from 'react';
import { 
  X, 
  ShieldCheck, 
  Cpu, 
  Clock, 
  Hash, 
  Layers, 
  Radio, 
  AlertTriangle,
  Bomb,
  FileCode
} from 'lucide-react';
import { Packet } from '../types';

interface PacketInspectorModalProps {
  packet: Packet | null;
  onClose: () => void;
  onDropPacket: (packetId: string) => void;
}

export const PacketInspectorModal: React.FC<PacketInspectorModalProps> = ({
  packet,
  onClose,
  onDropPacket,
}) => {
  if (!packet) return null;

  // Convert payload to mock hex representation
  const payloadHex = packet.payload
    .split('')
    .map((char) => char.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'))
    .join(' ');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in font-mono">
      <div className="bg-slate-900 border-2 border-cyan-500/60 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl glow-cyan">
        
        {/* Modal Header */}
        <div className="bg-slate-950 px-5 py-4 border-b border-cyan-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-300 font-bold">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
            <span className="tracking-wider">PACKET INSPECTOR // #{packet.seq}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-xs text-slate-300">
          
          {/* Status Badge Line */}
          <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 font-semibold">STATUS:</span>
            <span className="font-bold text-cyan-400 uppercase bg-cyan-950 border border-cyan-500/30 px-2.5 py-1 rounded-lg">
              {packet.status}
            </span>
          </div>

          {/* Grid Metadata */}
          <div className="grid grid-cols-2 gap-3">
            
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-500 text-[10px] uppercase font-bold flex items-center gap-1">
                <Hash className="w-3 h-3 text-cyan-400" /> Sequence Number
              </span>
              <span className="text-sm font-bold text-cyan-300">SEQ #{packet.seq}</span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-500 text-[10px] uppercase font-bold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" /> Checksum (Fletcher16)
              </span>
              <span className="text-sm font-bold text-emerald-300">{packet.checksum}</span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-500 text-[10px] uppercase font-bold flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-400" /> Retry Count / TTL
              </span>
              <span className="text-sm font-bold text-amber-300">
                {packet.retryCount} Retries | TTL: {packet.ttl}
              </span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-500 text-[10px] uppercase font-bold flex items-center gap-1">
                <Layers className="w-3 h-3 text-purple-400" /> Packet Direction
              </span>
              <span className="text-sm font-bold text-purple-300">
                {packet.direction === 'FORWARD' ? 'CLIENT → SERVER' : 'SERVER → CLIENT (ACK)'}
              </span>
            </div>

          </div>

          {/* Payload String Box */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-slate-400 text-[10px] font-bold">
              <span className="flex items-center gap-1">
                <FileCode className="w-3.5 h-3.5 text-cyan-400" /> PAYLOAD ASCII
              </span>
              <span>{packet.payload.length} CHARS ({packet.payload.length * 8} BITS)</span>
            </div>
            <div className="p-2.5 bg-slate-900 border border-cyan-500/20 rounded-lg text-cyan-300 font-bold text-sm">
              "{packet.payload}"
            </div>
          </div>

          {/* Payload Raw Hex Box */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
            <span className="text-slate-500 text-[10px] font-bold">RAW HEXADECIMAL STREAM:</span>
            <p className="font-mono text-cyan-400/80 text-[11px] tracking-widest break-all bg-slate-900 p-2 rounded border border-slate-800">
              {payloadHex || '00 00 00 00'}
            </p>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex justify-between items-center">
          <button
            onClick={() => {
              onDropPacket(packet.id);
              onClose();
            }}
            className="px-3.5 py-2 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/40 rounded-xl font-bold flex items-center gap-2 transition-all"
          >
            <Bomb className="w-4 h-4 text-rose-400" />
            <span>INTERCEPT & DESTROY PACKET</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition-all"
          >
            CLOSE
          </button>
        </div>

      </div>
    </div>
  );
};
