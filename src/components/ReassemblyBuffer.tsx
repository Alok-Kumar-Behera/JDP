import React from 'react';
import { 
  CheckCircle2, 
  Hourglass, 
  AlertCircle, 
  ShieldCheck, 
  Layers, 
  Sparkles,
  Database
} from 'lucide-react';
import { BufferSlot } from '../types';

interface ReassemblyBufferProps {
  bufferSlots: BufferSlot[];
  reassembledText: string;
  totalPacketsCount: number;
  isComplete: boolean;
  receivedCount: number;
}

export const ReassemblyBuffer: React.FC<ReassemblyBufferProps> = ({
  bufferSlots,
  reassembledText,
  totalPacketsCount,
  isComplete,
  receivedCount,
}) => {
  const progressPercent = totalPacketsCount > 0 
    ? Math.min(100, Math.round((receivedCount / totalPacketsCount) * 100))
    : 0;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm shadow-xl flex flex-col gap-4 font-mono text-xs">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider">
          <Database className="w-4 h-4" />
          <span>RECEIVER REASSEMBLY BUFFER</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400">
            {receivedCount} / {totalPacketsCount} PACKETS ({progressPercent}%)
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
              isComplete
                ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50 glow-emerald'
                : 'bg-slate-800 text-amber-300 border-slate-700'
            }`}
          >
            {isComplete ? 'REASSEMBLY COMPLETE' : 'IN PROGRESS'}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isComplete
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-400 glow-emerald'
                : 'bg-gradient-to-r from-cyan-500 to-blue-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Buffer Slot Tiles */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {bufferSlots.map((slot) => {
          const isReceived = slot.received;
          const isOutOfOrder = slot.isOutofOrder;

          return (
            <div
              key={slot.seq}
              className={`relative flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                isReceived
                  ? isOutOfOrder
                    ? 'bg-amber-950/80 border-amber-500/80 text-amber-200 glow-amber'
                    : 'bg-emerald-950/80 border-emerald-500/80 text-emerald-200 glow-emerald'
                  : 'bg-slate-950 border-slate-800 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-1 font-bold text-[11px]">
                {isReceived ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Hourglass className="w-3 h-3 text-slate-600 animate-pulse" />
                )}
                <span>SEQ #{slot.seq}</span>
              </div>

              {/* Slot Payload Content */}
              <div className="mt-1 text-[10px] font-mono truncate max-w-full font-bold">
                {isReceived ? (
                  <span className="text-white">"{slot.payload}"</span>
                ) : (
                  <span className="text-slate-600">---</span>
                )}
              </div>

              {/* Out-of-order indicator badge */}
              {isReceived && isOutOfOrder && (
                <span className="absolute -top-1.5 -right-1 bg-amber-500 text-slate-950 text-[8px] font-black px-1 rounded-full">
                  OOO
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Reassembled Text Output Box */}
      <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 space-y-1">
        <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
          <span>REASSEMBLED STREAM OUTPUT:</span>
          {isComplete && (
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <Sparkles className="w-3 h-3 text-emerald-400 animate-bounce" />
              100% INTEGRITY VERIFIED
            </span>
          )}
        </div>
        <p
          className={`font-mono text-sm tracking-wide break-all p-1 font-semibold ${
            isComplete ? 'text-emerald-300 text-shadow-neon' : 'text-slate-200'
          }`}
        >
          {reassembledText || <span className="text-slate-600 italic">Waiting for incoming packet stream...</span>}
        </p>
      </div>

    </div>
  );
};
