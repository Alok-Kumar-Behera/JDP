import React from 'react';
import { 
  Activity, 
  Terminal, 
  Trash2, 
  BarChart3, 
  TrendingDown, 
  RefreshCw, 
  Clock, 
  CheckCircle,
  AlertOctagon,
  Zap
} from 'lucide-react';
import { SimulationStats, LogEntry } from '../types';

interface MetricsAndConsoleProps {
  stats: SimulationStats;
  logs: LogEntry[];
  onClearLogs: () => void;
}

export const MetricsAndConsole: React.FC<MetricsAndConsoleProps> = ({
  stats,
  logs,
  onClearLogs,
}) => {
  const logContainerRef = React.useRef<HTMLDivElement>(null);

  // Auto scroll logs to bottom
  React.useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const lossPercent = stats.totalSent > 0 
    ? ((stats.totalLost / stats.totalSent) * 100).toFixed(1) 
    : '0.0';

  const retransmitPercent = stats.totalSent > 0 
    ? ((stats.totalRetransmitted / stats.totalSent) * 100).toFixed(1) 
    : '0.0';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 font-mono text-xs">
      
      {/* Network Telemetry Metrics Panel */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm shadow-xl flex flex-col justify-between gap-3">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider">
            <BarChart3 className="w-4 h-4" />
            <span>TELEMETRY METRICS</span>
          </div>
          <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/30">
            REAL-TIME STATS
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block mb-0.5">TOTAL TRANSMITTED</span>
            <span className="text-lg font-bold text-cyan-300">{stats.totalSent}</span>
            <span className="text-[9px] text-slate-500 block">Packets Dispatched</span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block mb-0.5">DELIVERED & ACKED</span>
            <span className="text-lg font-bold text-emerald-400">{stats.totalDelivered}</span>
            <span className="text-[9px] text-slate-500 block">Confirmed Received</span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block mb-0.5">PACKET LOSS RATE</span>
            <span className="text-lg font-bold text-rose-400">{lossPercent}%</span>
            <span className="text-[9px] text-slate-500 block">{stats.totalLost} Lost Packets</span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block mb-0.5">RETRANSMISSIONS</span>
            <span className="text-lg font-bold text-amber-400">{retransmitPercent}%</span>
            <span className="text-[9px] text-slate-500 block">{stats.totalRetransmitted} Retries</span>
          </div>

        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-slate-300">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>AVG ROUND-TRIP TIME (RTT):</span>
          </div>
          <span className="font-bold text-cyan-300 text-sm bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
            {stats.avgRttMs} ms
          </span>
        </div>

      </div>

      {/* Cyber Event Terminal Console */}
      <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-sm shadow-xl flex flex-col gap-2">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider">
            <Terminal className="w-4 h-4" />
            <span>NETWORK EVENT CONSOLE LOG</span>
          </div>
          <button
            onClick={onClearLogs}
            className="flex items-center gap-1 text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700 transition-all"
            title="Clear event log"
          >
            <Trash2 className="w-3 h-3 text-slate-400" />
            <span>CLEAR LOG</span>
          </button>
        </div>

        {/* Scrollable Terminal Box */}
        <div
          ref={logContainerRef}
          className="bg-slate-950 rounded-xl border border-slate-800 p-3 h-48 overflow-y-auto space-y-1 font-mono text-[11px] leading-relaxed select-text"
        >
          {logs.length === 0 ? (
            <div className="text-slate-600 italic text-center py-10">
              No network events logged yet. Start simulation to inspect packet traffic...
            </div>
          ) : (
            logs.map((log) => {
              let tagColor = 'bg-slate-800 text-slate-300 border-slate-700';
              if (log.type === 'TX') tagColor = 'bg-cyan-950 text-cyan-300 border-cyan-500/40';
              if (log.type === 'RX') tagColor = 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
              if (log.type === 'ACK') tagColor = 'bg-emerald-900 text-emerald-200 border-emerald-400/40';
              if (log.type === 'LOSS') tagColor = 'bg-rose-950 text-rose-300 border-rose-500/50';
              if (log.type === 'RETRANSMIT') tagColor = 'bg-amber-950 text-amber-300 border-amber-500/50';
              if (log.type === 'COMPLETE') tagColor = 'bg-purple-950 text-purple-300 border-purple-500/50';

              return (
                <div key={log.id} className="flex items-start gap-2 hover:bg-slate-900/50 px-1 py-0.5 rounded transition-colors">
                  <span className="text-slate-500 text-[10px] shrink-0 font-semibold">{log.timestamp}</span>
                  <span className={`px-1.5 py-0.2 rounded border text-[9px] font-bold shrink-0 ${tagColor}`}>
                    [{log.type}]
                  </span>
                  <span className="text-slate-300">{log.message}</span>
                </div>
              );
            })
          )}
        </div>

      </div>

    </div>
  );
};
