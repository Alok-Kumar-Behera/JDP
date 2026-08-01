import React from 'react';
import { 
  Gauge, 
  Clock, 
  AlertTriangle, 
  Sliders, 
  Layers, 
  Network, 
  Send,
  Radio,
  FileText,
  Bomb
} from 'lucide-react';
import { SimulationConfig, NetworkTopology } from '../types';

interface ControlPanelProps {
  config: SimulationConfig;
  onChangeConfig: (updates: Partial<SimulationConfig>) => void;
  onForceDropNext: () => void;
  onSendCustomMessage: (msg: string) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  config,
  onChangeConfig,
  onForceDropNext,
  onSendCustomMessage,
}) => {
  const [inputText, setInputText] = React.useState(config.messagePayload);

  const handleSubmitPayload = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendCustomMessage(inputText.trim());
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm shadow-xl flex flex-col gap-5 font-mono text-xs text-slate-300">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
          <Sliders className="w-4 h-4" />
          <span>NETWORK PARAMETERS</span>
        </div>
        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
          REAL-TIME TUNING
        </span>
      </div>

      {/* Speed Controller */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-slate-300">
          <label className="flex items-center gap-1.5 font-semibold">
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            <span>SIMULATION SPEED</span>
          </label>
          <span className="text-cyan-400 font-bold bg-cyan-950/80 border border-cyan-500/30 px-2 py-0.5 rounded">
            {config.speedMultiplier}x
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1 pt-1">
          {[0.25, 0.5, 1, 2, 4].map((spd) => (
            <button
              key={spd}
              onClick={() => onChangeConfig({ speedMultiplier: spd })}
              className={`py-1 rounded text-center font-bold border transition-all ${
                config.speedMultiplier === spd
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 glow-cyan-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      {/* Packet Delay / Latency Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center">
          <label className="flex items-center gap-1.5 font-semibold text-slate-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>PACKET DELAY (LATENCY)</span>
          </label>
          <span className="text-amber-400 font-bold bg-amber-950/80 border border-amber-500/30 px-2 py-0.5 rounded">
            {config.baseDelayMs} ms
          </span>
        </div>
        <input
          type="range"
          min={100}
          max={2000}
          step={50}
          value={config.baseDelayMs}
          onChange={(e) => onChangeConfig({ baseDelayMs: Number(e.target.value) })}
          className="w-full accent-amber-400 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-500">
          <span>Fast (100ms)</span>
          <span>Slow (2000ms)</span>
        </div>
      </div>

      {/* Packet Loss Rate */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center">
          <label className="flex items-center gap-1.5 font-semibold text-slate-300">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span>PACKET LOSS RATE</span>
          </label>
          <span className="text-rose-400 font-bold bg-rose-950/80 border border-rose-500/30 px-2 py-0.5 rounded">
            {Math.round(config.packetLossRate * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={0.75}
          step={0.05}
          value={config.packetLossRate}
          onChange={(e) => onChangeConfig({ packetLossRate: Number(e.target.value) })}
          className="w-full accent-rose-400 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-500">
          <span>0% (Perfect)</span>
          <span>75% (Heavy Dropping)</span>
        </div>
      </div>

      {/* TCP Sliding Window Size (if TCP) */}
      {config.protocol === 'TCP' && (
        <div className="space-y-1.5 bg-slate-950/60 p-2.5 rounded-xl border border-cyan-500/20">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-1.5 font-semibold text-cyan-300">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>TCP WINDOW SIZE</span>
            </label>
            <span className="text-cyan-400 font-bold bg-cyan-950 border border-cyan-500/40 px-2 py-0.5 rounded">
              {config.windowSize} PKTS
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            step={1}
            value={config.windowSize}
            onChange={(e) => onChangeConfig({ windowSize: Number(e.target.value) })}
            className="w-full accent-cyan-400 bg-slate-900 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
          <p className="text-[10px] text-slate-400 leading-tight">
            Controls max unacknowledged packets in flight concurrently.
          </p>
        </div>
      )}

      {/* Network Topology */}
      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 font-semibold text-slate-300">
          <Network className="w-3.5 h-3.5 text-blue-400" />
          <span>TOPOLOGY ROUTING</span>
        </label>
        <div className="grid grid-cols-3 gap-1">
          {(['DIRECT', 'SINGLE_ROUTER', 'MULTI_HOP'] as NetworkTopology[]).map((top) => (
            <button
              key={top}
              onClick={() => onChangeConfig({ topology: top })}
              className={`py-1.5 px-1 rounded text-center text-[11px] font-bold border transition-all ${
                config.topology === top
                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/60 glow-cyan-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
              }`}
            >
              {top === 'DIRECT' ? 'P2P Direct' : top === 'SINGLE_ROUTER' ? '1-Router' : '3-Hop Grid'}
            </button>
          ))}
        </div>
      </div>

      {/* Manual Packet Nuke / Intercept Button */}
      <div className="pt-1">
        <button
          onClick={onForceDropNext}
          className="w-full py-2.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/40 rounded-xl flex items-center justify-center gap-2 font-bold transition-all shadow-lg hover:shadow-rose-900/30"
        >
          <Bomb className="w-4 h-4 text-rose-400 animate-bounce" />
          <span>FORCE DROP NEXT PACKET</span>
        </button>
      </div>

      {/* Custom Payload Form */}
      <form onSubmit={handleSubmitPayload} className="pt-2 border-t border-slate-800 space-y-2">
        <label className="flex items-center gap-1.5 font-semibold text-slate-300">
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
          <span>PAYLOAD MESSAGE</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type message to transmit..."
            className="flex-1 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none font-mono"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-lg transition-all flex items-center justify-center"
            title="Send new message payload"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

    </div>
  );
};
