import { motion, AnimatePresence } from 'framer-motion';
import type { PasswordAnalysis, CrackTimeEstimate } from '../types';

interface CrackTimeCardProps {
  analysis: PasswordAnalysis;
}

const SCENARIO_ORDER = ['onlineThrottled', 'onlineUnthrottled', 'offlineSlow', 'offlineFast', 'gpuCluster', 'quantum'] as const;

function getTimeColor(seconds: number): string {
  if (seconds < 60) return '#ef4444';
  if (seconds < 3600) return '#f97316';
  if (seconds < 86400) return '#eab308';
  if (seconds < 31536000) return '#84cc16';
  if (seconds < 3153600000) return '#10b981';
  return '#00d4ff';
}

function CrackRow({ label, estimate, index }: { label: string; estimate: CrackTimeEstimate; index: number }) {
  const color = getTimeColor(estimate.seconds);

  return (
    <motion.div
      className="flex items-center gap-3 py-2.5 border-b border-white/5 last:border-0"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35 }}
    >
      <span className="text-base flex-shrink-0">{estimate.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-sm text-slate-300 font-medium">{estimate.label}</div>
        <div className="text-xs text-slate-600 truncate">{estimate.description}</div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className="text-sm font-bold font-mono" style={{ color }}>
          {estimate.value}
        </div>
      </div>
    </motion.div>
  );
}

export default function CrackTimeCard({ analysis }: CrackTimeCardProps) {
  const fastest = analysis.isEmpty ? null : analysis.crackTimes.gpuCluster;
  const fastestColor = fastest ? getTimeColor(fastest.seconds) : '#64748b';

  return (
    <div className="glass-card p-5 h-full space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="section-label">Attack Resistance</p>
          <h3 className="section-title mt-1">Crack Time Estimates</h3>
        </div>
      </div>

      {/* Fastest crack time highlight */}
      <div
        className="p-4 rounded-lg border"
        style={{
          background: `${fastestColor}08`,
          borderColor: `${fastestColor}20`,
        }}
      >
        <div className="text-xs text-slate-600 mb-1">Fastest estimated crack time</div>
        <AnimatePresence mode="wait">
          <motion.div
            key={fastest?.value || 'empty'}
            className="text-2xl font-bold font-mono"
            style={{ color: fastestColor }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
          >
            {analysis.isEmpty ? '—' : fastest?.value}
          </motion.div>
        </AnimatePresence>
        <div className="text-xs text-slate-600 mt-0.5">GPU Cluster @ 100B hashes/sec</div>
      </div>

      {/* All scenarios */}
      <div>
        {analysis.isEmpty ? (
          <div className="text-center py-6 text-slate-700 text-sm">Enter a password to see crack time estimates</div>
        ) : (
          SCENARIO_ORDER.map((key, i) => (
            <CrackRow
              key={key}
              label={key}
              estimate={analysis.crackTimes[key]}
              index={i}
            />
          ))
        )}
      </div>

      {/* Disclaimer */}
      <p className="text-2xs text-slate-700 italic">
        Estimates assume optimal attack conditions and average hardware. Real-world times may vary significantly.
      </p>
    </div>
  );
}
