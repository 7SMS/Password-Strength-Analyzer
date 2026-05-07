import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PasswordAnalysis, DetectedPattern } from '../types';

interface PasswordHeatmapProps {
  password: string;
  analysis: PasswordAnalysis;
}

interface CharInfo {
  char: string;
  color: string;
  bg: string;
  label: string;
}

function getCharInfo(char: string, index: number, password: string, patterns: DetectedPattern[]): CharInfo {
  // Check if this char is part of a detected pattern
  const inPattern = patterns.filter(p => p.indices?.includes(index));
  const worstPattern = inPattern.sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return order[a.severity] - order[b.severity];
  })[0];

  if (worstPattern) {
    const colors = {
      critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.15)', label: 'Pattern detected' },
      high: { color: '#f97316', bg: 'rgba(249,115,22,0.12)', label: 'Weak pattern' },
      medium: { color: '#eab308', bg: 'rgba(234,179,8,0.12)', label: 'Predictable' },
      low: { color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', label: 'Common' },
    };
    return { char, ...colors[worstPattern.severity] };
  }

  // Symbol: excellent
  if (/[^a-zA-Z0-9\s]/.test(char)) {
    return { char, color: '#00d4ff', bg: 'rgba(0,212,255,0.12)', label: 'Symbol — excellent' };
  }
  // Uppercase
  if (/[A-Z]/.test(char)) {
    return { char, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', label: 'Uppercase' };
  }
  // Digit
  if (/[0-9]/.test(char)) {
    return { char, color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', label: 'Digit' };
  }
  // Check for repeated chars
  const freq: Record<string, number> = {};
  for (const c of password) freq[c] = (freq[c] || 0) + 1;
  if (freq[char] > 2) {
    return { char, color: '#eab308', bg: 'rgba(234,179,8,0.1)', label: 'Repeated character' };
  }
  // Lowercase
  return { char, color: '#64748b', bg: 'rgba(100,116,139,0.08)', label: 'Lowercase' };
}

export default function PasswordHeatmap({ password, analysis }: PasswordHeatmapProps) {
  const charInfos = useMemo(() => {
    if (!password) return [];
    return password.split('').map((char, i) =>
      getCharInfo(char, i, password, analysis.patterns)
    );
  }, [password, analysis.patterns]);

  if (!password) {
    return (
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="section-label">Password Heatmap</span>
        </div>
        <div className="flex items-center justify-center h-16 text-slate-700 text-sm">
          Enter a password to see character analysis
        </div>
      </div>
    );
  }

  const legend = [
    { color: '#00d4ff', label: 'Symbol' },
    { color: '#3b82f6', label: 'Uppercase' },
    { color: '#8b5cf6', label: 'Digit' },
    { color: '#64748b', label: 'Lowercase' },
    { color: '#eab308', label: 'Repeated' },
    { color: '#f97316', label: 'Weak Pattern' },
    { color: '#ef4444', label: 'Critical Pattern' },
  ];

  return (
    <div className="glass-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="section-label">Character Heatmap</span>
        <span className="text-xs text-slate-600">{password.length} chars</span>
      </div>

      {/* Heatmap */}
      <div className="flex flex-wrap gap-1">
        <AnimatePresence mode="popLayout">
          {charInfos.map((info, i) => (
            <motion.div
              key={`${i}-${info.char}`}
              layout
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.15, delay: Math.min(i * 0.02, 0.3) }}
              title={`"${info.char}" — ${info.label}`}
              className="relative group"
            >
              <div
                className="w-8 h-9 rounded-md flex items-center justify-center font-mono text-sm font-semibold cursor-default transition-transform duration-150 hover:scale-110"
                style={{
                  color: info.color,
                  background: info.bg,
                  border: `1px solid ${info.color}25`,
                  boxShadow: `0 0 6px ${info.color}15`,
                }}
              >
                {info.char === ' ' ? '␣' : info.char}
              </div>
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded text-2xs bg-bg-elevated border border-white/10 text-slate-300 whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-10">
                {info.label}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 border-t border-white/5">
        {legend.map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-sm" style={{ background: color, opacity: 0.7 }} />
            <span className="text-2xs text-slate-600">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
