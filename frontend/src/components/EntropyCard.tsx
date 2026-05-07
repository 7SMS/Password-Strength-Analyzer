import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import type { PasswordAnalysis } from '../types';
import { analyzeEntropy } from '../utils/entropyCalculator';

interface EntropyCardProps {
  analysis: PasswordAnalysis;
  password: string;
}

export default function EntropyCard({ analysis, password }: EntropyCardProps) {
  const entropyData = useMemo(() => analyzeEntropy(password), [password]);

  const bits = analysis.isEmpty ? 0 : analysis.entropy;
  const { classificationColor, classification } = entropyData;

  const radarData = [
    { subject: 'Lowercase', value: entropyData.hasLower ? 100 : 0, fullMark: 100 },
    { subject: 'Uppercase', value: entropyData.hasUpper ? 100 : 0, fullMark: 100 },
    { subject: 'Digits', value: entropyData.hasDigit ? 100 : 0, fullMark: 100 },
    { subject: 'Symbols', value: entropyData.hasSymbol ? 100 : 0, fullMark: 100 },
    { subject: 'Uniqueness', value: analysis.isEmpty ? 0 : analysis.categories.uniqueness, fullMark: 100 },
    { subject: 'Length', value: analysis.isEmpty ? 0 : analysis.categories.length, fullMark: 100 },
  ];

  const ENTROPY_SCALE = [
    { label: '< 28 bits', desc: 'Very Weak', color: '#ef4444' },
    { label: '28–36 bits', desc: 'Weak', color: '#f97316' },
    { label: '36–60 bits', desc: 'Reasonable', color: '#eab308' },
    { label: '60–80 bits', desc: 'Strong', color: '#10b981' },
    { label: '80–128 bits', desc: 'Very Strong', color: '#00d4ff' },
    { label: '> 128 bits', desc: 'Extreme', color: '#8b5cf6' },
  ];

  return (
    <div className="glass-card p-5 h-full space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="section-label">Entropy Analysis</p>
          <h3 className="section-title mt-1">Password Randomness</h3>
        </div>
        <div
          className="px-2.5 py-1 rounded-lg text-xs font-semibold border"
          style={{ color: classificationColor, background: `${classificationColor}12`, borderColor: `${classificationColor}25` }}
        >
          {classification}
        </div>
      </div>

      {/* Main entropy display */}
      <div className="flex items-end gap-2">
        <motion.div
          key={Math.round(bits)}
          className="text-5xl font-bold font-mono"
          style={{ color: classificationColor }}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {analysis.isEmpty ? '—' : Math.round(bits)}
        </motion.div>
        {!analysis.isEmpty && (
          <div className="pb-1">
            <div className="text-slate-400 text-sm font-medium">bits</div>
            <div className="text-slate-600 text-xs">of entropy</div>
          </div>
        )}
      </div>

      {/* Pool size */}
      {!analysis.isEmpty && (
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-white/3 border border-white/5">
            <div className="text-xl font-bold font-mono text-slate-200">{entropyData.poolSize}</div>
            <div className="text-xs text-slate-600 mt-0.5">Character Pool Size</div>
          </div>
          <div className="p-3 rounded-lg bg-white/3 border border-white/5">
            <div className="text-xl font-bold font-mono text-slate-200">{analysis.characterStats.unique}</div>
            <div className="text-xs text-slate-600 mt-0.5">Unique Characters</div>
          </div>
        </div>
      )}

      {/* Radar chart */}
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={radarData} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
            <PolarGrid stroke="rgba(255,255,255,0.06)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10 }} />
            <Radar
              name="password"
              dataKey="value"
              stroke={classificationColor}
              fill={classificationColor}
              fillOpacity={0.15}
              strokeWidth={1.5}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Entropy scale reference */}
      <div className="space-y-1.5 pt-1 border-t border-white/5">
        <p className="text-xs text-slate-600 mb-2">Entropy Scale Reference</p>
        {ENTROPY_SCALE.map(({ label, desc, color }) => {
          const isActive = !analysis.isEmpty && classification === desc;
          return (
            <div key={desc} className={`flex items-center justify-between text-xs transition-opacity ${isActive ? 'opacity-100' : 'opacity-40'}`}>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                <span style={{ color: isActive ? color : '#64748b', fontWeight: isActive ? 600 : 400 }}>{desc}</span>
              </div>
              <span className="text-slate-700 font-mono">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
