import { motion } from 'framer-motion';
import type { PasswordAnalysis } from '../types';
import { getStrengthConfig, STRENGTH_CONFIGS } from '../types';

interface StrengthMeterProps {
  analysis: PasswordAnalysis;
}

const LEVELS = ['Critical', 'Weak', 'Fair', 'Good', 'Strong', 'Fortress'] as const;

export default function StrengthMeter({ analysis }: StrengthMeterProps) {
  const config = getStrengthConfig(analysis.score);
  const activeIdx = LEVELS.indexOf(analysis.strength);

  return (
    <div className="space-y-3">
      {/* Segmented bars */}
      <div className="flex gap-1.5">
        {LEVELS.map((level, i) => {
          const lvlConfig = STRENGTH_CONFIGS[level];
          const isActive = !analysis.isEmpty && i <= activeIdx;
          const isCurrent = !analysis.isEmpty && i === activeIdx;
          return (
            <div key={level} className="flex-1 space-y-1">
              <div className="h-2 rounded-full overflow-hidden bg-white/5">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: isActive ? lvlConfig.color : 'transparent',
                    boxShadow: isCurrent ? `0 0 8px ${lvlConfig.color}80` : 'none',
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: isActive ? '100%' : '0%' }}
                  transition={{ duration: 0.5, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <div
                className="text-2xs text-center font-medium transition-colors duration-300"
                style={{ color: isCurrent ? lvlConfig.color : '#334155' }}
              >
                {level}
              </div>
            </div>
          );
        })}
      </div>

      {/* Character type indicators */}
      {!analysis.isEmpty && (
        <motion.div
          className="flex items-center gap-3 flex-wrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          {[
            { label: 'Lowercase', active: analysis.characterStats.lowercase > 0, count: analysis.characterStats.lowercase },
            { label: 'Uppercase', active: analysis.characterStats.uppercase > 0, count: analysis.characterStats.uppercase },
            { label: 'Numbers', active: analysis.characterStats.digits > 0, count: analysis.characterStats.digits },
            { label: 'Symbols', active: analysis.characterStats.symbols > 0, count: analysis.characterStats.symbols },
          ].map(({ label, active, count }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div
                className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                style={{
                  background: active ? config.color : '#1e293b',
                  boxShadow: active ? `0 0 4px ${config.color}` : 'none',
                }}
              />
              <span className="text-xs transition-colors duration-300" style={{ color: active ? '#94a3b8' : '#334155' }}>
                {label}
                {active && <span className="ml-1 font-mono" style={{ color: config.color }}>({count})</span>}
              </span>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
