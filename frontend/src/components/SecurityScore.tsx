import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download } from 'lucide-react';
import type { PasswordAnalysis, CategoryScores, BreachResult } from '../types';
import { getStrengthConfig } from '../types';
import { exportSecurityReport } from '../utils/reportExporter';
import clsx from 'clsx';

interface SecurityScoreProps {
  analysis: PasswordAnalysis;
  breach?: BreachResult;
}

function AnimatedNumber({ value, duration = 800 }: { value: number; duration?: number }) {
  const [displayed, setDisplayed] = useState(0);
  const animRef = useRef<number>();
  const startRef = useRef<number>();
  const startValue = useRef(0);

  useEffect(() => {
    startValue.current = displayed;
    startRef.current = undefined;
    if (animRef.current) cancelAnimationFrame(animRef.current);

    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(startValue.current + (value - startValue.current) * eased));
      if (progress < 1) animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [value]);

  return <>{displayed}</>;
}

function ScoreGauge({ score, color }: { score: number; color: string }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-36 h-36 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" width="144" height="144" viewBox="0 0 144 144">
        {/* Track */}
        <circle cx="72" cy="72" r={radius} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="10" />
        {/* Progress */}
        <motion.circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: `drop-shadow(0 0 8px ${color}60)` }}
        />
        {/* Glow ring */}
        <circle cx="72" cy="72" r={radius} fill="none" stroke={color} strokeWidth="1" opacity="0.1" />
      </svg>
      <div className="relative z-10 text-center">
        <div className="text-3xl font-bold font-mono" style={{ color }}>
          <AnimatedNumber value={score} />
        </div>
        <div className="text-slate-500 text-xs mt-0.5">/ 100</div>
      </div>
    </div>
  );
}

const CATEGORY_META: Record<keyof CategoryScores, { label: string; description: string; icon: string }> = {
  complexity: { label: 'Complexity', description: 'Character type diversity', icon: '⬡' },
  entropy: { label: 'Entropy', description: 'Randomness in bits', icon: '∿' },
  predictability: { label: 'Predictability', description: 'Pattern resistance', icon: '◈' },
  exposureRisk: { label: 'Exposure Risk', description: 'Known attack resilience', icon: '⊗' },
  length: { label: 'Length', description: 'Character count score', icon: '≡' },
  uniqueness: { label: 'Uniqueness', description: 'Unique character ratio', icon: '◇' },
};

function CategoryCard({ category, value }: { category: keyof CategoryScores; value: number }) {
  const meta = CATEGORY_META[category];
  const color = value >= 80 ? '#10b981' : value >= 60 ? '#84cc16' : value >= 40 ? '#eab308' : value >= 20 ? '#f97316' : '#ef4444';

  return (
    <motion.div
      className="glass-card p-4 space-y-3"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-slate-400 text-sm font-medium">{meta.label}</div>
          <div className="text-slate-600 text-xs mt-0.5">{meta.description}</div>
        </div>
        <span className="text-lg" style={{ color, opacity: 0.8 }}>{meta.icon}</span>
      </div>

      {/* Score */}
      <div className="flex items-end justify-between">
        <div className="text-2xl font-bold font-mono" style={{ color }}>
          <AnimatedNumber value={value} />
          <span className="text-sm text-slate-600 ml-0.5">/100</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-track">
        <motion.div
          className="progress-fill"
          style={{ background: color, boxShadow: `0 0 8px ${color}40` }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </motion.div>
  );
}

export default function SecurityScore({ analysis, breach }: SecurityScoreProps) {
  const config = getStrengthConfig(analysis.score);
  const [exported, setExported] = useState(false);

  const handleExport = () => {
    if (analysis.isEmpty) return;
    exportSecurityReport(analysis, breach ?? { found: false, count: 0, loading: false, checked: false });
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Main score */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Gauge */}
          <div className="flex-shrink-0">
            <ScoreGauge score={analysis.isEmpty ? 0 : analysis.score} color={config.color} />
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left space-y-3">
            <div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={analysis.strength}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2
                    className="text-3xl font-bold tracking-tight"
                    style={{ color: config.color, textShadow: `0 0 20px ${config.color}40` }}
                  >
                    {analysis.isEmpty ? 'No Password' : analysis.strength}
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">{analysis.isEmpty ? 'Enter a password to begin analysis' : config.description}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Export button */}
            {!analysis.isEmpty && (
              <motion.button
                onClick={handleExport}
                className="btn-secondary text-xs py-1.5 self-start sm:self-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                title="Download security report as .txt"
              >
                <Download size={12} />
                {exported ? 'Downloaded!' : 'Export Report'}
              </motion.button>
            )}

            {/* Stats row */}
            {!analysis.isEmpty && (
              <motion.div
                className="grid grid-cols-3 gap-4 pt-3 border-t border-white/5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div>
                  <div className="text-lg font-bold font-mono text-slate-200">
                    <AnimatedNumber value={Math.round(analysis.entropy)} />
                    <span className="text-xs text-slate-500 ml-1">bits</span>
                  </div>
                  <div className="text-xs text-slate-600">Entropy</div>
                </div>
                <div>
                  <div className="text-lg font-bold font-mono text-slate-200">
                    <AnimatedNumber value={analysis.characterStats.total} />
                  </div>
                  <div className="text-xs text-slate-600">Characters</div>
                </div>
                <div>
                  <div className="text-lg font-bold font-mono text-slate-200">
                    <AnimatedNumber value={analysis.patterns.length} />
                  </div>
                  <div className="text-xs text-slate-600">Issues Found</div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Category cards */}
      <div>
        <h3 className="section-label mb-3">Security Categories</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {(Object.keys(CATEGORY_META) as (keyof CategoryScores)[]).map((cat, i) => (
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <CategoryCard category={cat} value={analysis.isEmpty ? 0 : analysis.categories[cat]} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
