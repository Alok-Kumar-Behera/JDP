import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward, 
  Zap, 
  Radio, 
  Layers, 
  ShieldCheck, 
  SlidersHorizontal,
  Flame,
  Activity
} from 'lucide-react';
import { ProtocolMode, SimulationConfig } from '../types';

interface CyberHeaderProps {
  config: SimulationConfig;
  onChangeConfig: (newConfig: Partial<SimulationConfig>) => void;
  onPlay: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
  onSendNewMessage: () => void;
  activePacketsCount: number;
  onSelectPreset: (preset: 'ideal' | 'congestion' | 'chaos' | 'udp_stream') => void;
}

export const CyberHeader: React.FC<CyberHeaderProps> = ({
  config,
  onChangeConfig,
  onPlay,
  onPause,
  onStep,
  onReset,
  onSendNewMessage,
  activePacketsCount,
  onSelectPreset,
}) => {
  return (
    <header className="bg-slate-950/90 border-b border-cyan-500/20 px-4 py-3 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Status */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500/40 flex items-center justify-center glow-cyan">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-wider text-cyan-100 uppercase text-shadow-neon font-mono">
                PACKET<span className="text-cyan-400">.JOURNEY</span>
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-500/30">
                v2.6 SIM
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono flex items-center gap-2">
              <span className={`inline-block w-2 h-2 rounded-full ${config.isRunning ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
              <span>{config.isRunning ? 'TRANSMITTING DATA' : 'SIMULATION PAUSED'}</span>
              <span className="text-slate-600">|</span>
              <span className="text-cyan-400/80">{activePacketsCount} PACKETS IN FLIGHT</span>
            </p>
          </div>
        </div>

        {/* Primary Controls: Play/Pause, Step, Reset, New Stream */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
          {config.isRunning ? (
            <button
              onClick={onPause}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-mono font-bold transition-all"
              title="Pause Simulation"
            >
              <Pause className="w-4 h-4 fill-current" />
              <span>PAUSE</span>
            </button>
          ) : (
            <button
              onClick={onPlay}
              className="flex items-center gap-1.5 px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-mono font-bold transition-all glow-cyan-sm"
              title="Start / Resume Simulation"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>PLAY</span>
            </button>
          )}

          <button
            onClick={onStep}
            disabled={config.isRunning}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:hover:bg-slate-800 rounded-lg border border-slate-700 text-xs font-mono transition-all"
            title="Step Forward Single Frame"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            onClick={onReset}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 text-xs font-mono transition-all"
            title="Reset Simulation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="h-6 w-px bg-slate-800 my-auto" />

          <button
            onClick={onSendNewMessage}
            className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-cyan-600/30 to-blue-600/30 hover:from-cyan-500/40 hover:to-blue-500/40 text-cyan-200 border border-cyan-500/40 rounded-lg text-xs font-mono font-semibold transition-all"
          >
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>TRANSMIT PAYLOAD</span>
          </button>
        </div>

        {/* Protocol Selector & Quick Presets */}
        <div className="flex items-center gap-3">
          {/* Protocol Toggle */}
          <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-slate-800 text-xs font-mono">
            <button
              onClick={() => onChangeConfig({ protocol: 'TCP' })}
              className={`px-3 py-1 rounded-md transition-all font-bold ${
                config.protocol === 'TCP'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 glow-cyan-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              TCP (Reliable)
            </button>
            <button
              onClick={() => onChangeConfig({ protocol: 'UDP' })}
              className={`px-3 py-1 rounded-md transition-all font-bold ${
                config.protocol === 'UDP'
                  ? 'bg-magenta-500/20 text-pink-300 border border-pink-500/40 glow-magenta'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              UDP (Fast)
            </button>
          </div>

          {/* Preset scenarios dropdown / quick buttons */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs font-mono">
            <span className="text-slate-500 text-[10px] uppercase">Presets:</span>
            <button
              onClick={() => onSelectPreset('ideal')}
              className="px-2 py-1 bg-slate-900 hover:bg-emerald-950/60 text-emerald-400 border border-emerald-500/20 rounded transition-all"
            >
              ⚡ Ideal
            </button>
            <button
              onClick={() => onSelectPreset('congestion')}
              className="px-2 py-1 bg-slate-900 hover:bg-amber-950/60 text-amber-400 border border-amber-500/20 rounded transition-all"
            >
              ⚠️ Congested
            </button>
            <button
              onClick={() => onSelectPreset('chaos')}
              className="px-2 py-1 bg-slate-900 hover:bg-rose-950/60 text-rose-400 border border-rose-500/20 rounded transition-all"
            >
              🔥 Chaos
            </button>
          </div>
        </div>

      </div>
    </header>
  );
};
