import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, AlertTriangle, CheckCircle, Info, TrendingUp, ChevronRight } from 'lucide-react';
import type { PasswordAnalysis, DetectedPattern } from '../types';
import { getStrengthConfig } from '../types';

interface SecurityTipsProps {
  analysis: PasswordAnalysis;
}

const SEVERITY_CONFIG = {
  critical: { icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', label: 'Critical' },
  high: { icon: AlertTriangle, color: '#f97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.2)', label: 'High Risk' },
  medium: { icon: Info, color: '#eab308', bg: 'rgba(234,179,8,0.08)', border: 'rgba(234,179,8,0.2)', label: 'Medium' },
  low: { icon: Info, color: '#64748b', bg: 'rgba(100,116,139,0.08)', border: 'rgba(100,116,139,0.15)', label: 'Info' },
};

const GENERAL_TIPS = [
  {
    icon: '🔑',
    title: 'Use a Password Manager',
    body: 'Store unique 20+ character passwords for every account. Bitwarden, 1Password, and Dashlane are excellent choices.',
    category: 'Best Practice',
  },
  {
    icon: '🔐',
    title: 'Enable Two-Factor Authentication',
    body: 'Even a strong password can be phished. 2FA adds a second layer that prevents account takeover.',
    category: 'Defense in Depth',
  },
  {
    icon: '🎲',
    title: 'Randomness Beats Complexity Rules',
    body: '"Tr0ub4dor&3" is weaker than "correct horse battery staple" — length and true randomness matter most.',
    category: 'Entropy',
  },
  {
    icon: '🚫',
    title: 'Never Reuse Passwords',
    body: 'Password reuse turns a breach at one site into access to all your accounts. Credential stuffing is rampant.',
    category: 'Security Hygiene',
  },
  {
    icon: '📋',
    title: 'NIST 2024 Guidelines',
    body: 'NIST SP 800-63B recommends: 15+ characters, no complexity rules, check against breach databases, no periodic rotation.',
    category: 'Standards',
  },
  {
    icon: '🧠',
    title: 'Passphrase Strategy',
    body: '4+ random words from the Diceware list creates ~77 bits of entropy — more secure than most complex passwords.',
    category: 'Strategy',
  },
];

function PatternWarning({ pattern }: { pattern: DetectedPattern }) {
  const sc = SEVERITY_CONFIG[pattern.severity];
  const Icon = sc.icon;
  return (
    <motion.div
      className="flex items-start gap-3 p-3 rounded-lg border"
      style={{ background: sc.bg, borderColor: sc.border }}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      layout
    >
      <Icon size={14} className="mt-0.5 flex-shrink-0" style={{ color: sc.color }} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium" style={{ color: sc.color }}>
            {pattern.description}
          </span>
          <span
            className="text-2xs px-1.5 py-0.5 rounded font-semibold"
            style={{ color: sc.color, background: `${sc.color}15` }}
          >
            {sc.label}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function SecurityTips({ analysis }: SecurityTipsProps) {
  const config = getStrengthConfig(analysis.score);
  const hasIssues = !analysis.isEmpty && analysis.patterns.length > 0;
  const hasSuggestions = !analysis.isEmpty && analysis.suggestions.length > 0;

  return (
    <div className="space-y-5">
      {/* Detected issues */}
      {hasIssues && (
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="section-label">Vulnerability Report</p>
              <h3 className="section-title mt-1">Detected Issues</h3>
            </div>
            <span
              className="px-2.5 py-1 rounded-full text-xs font-bold border"
              style={{
                color: '#ef4444',
                background: 'rgba(239,68,68,0.1)',
                borderColor: 'rgba(239,68,68,0.25)',
              }}
            >
              {analysis.patterns.length} issue{analysis.patterns.length > 1 ? 's' : ''}
            </span>
          </div>
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {analysis.patterns.map((p, i) => (
                <PatternWarning key={`${p.type}-${i}`} pattern={p} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Personalized suggestions */}
      {hasSuggestions && (
        <div className="glass-card p-5 space-y-4">
          <div>
            <p className="section-label">AI Recommendations</p>
            <h3 className="section-title mt-1">Improvement Suggestions</h3>
          </div>
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {analysis.suggestions.map((tip, i) => (
                <motion.div
                  key={tip}
                  className="flex items-start gap-3 p-3 rounded-lg bg-white/2 border border-white/5 hover:border-white/10 transition-colors duration-200"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div
                    className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold"
                    style={{ background: `${config.color}15`, color: config.color }}
                  >
                    {i + 1}
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed">{tip}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Good password confirmation */}
      {!analysis.isEmpty && analysis.score >= 76 && analysis.patterns.length === 0 && (
        <motion.div
          className="glass-card p-5 flex items-center gap-4"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ borderColor: 'rgba(16,185,129,0.2)' }}
        >
          <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
            <CheckCircle size={22} className="text-emerald-400" />
          </div>
          <div>
            <div className="text-emerald-400 font-bold text-base">Excellent Password</div>
            <p className="text-slate-500 text-sm mt-0.5">
              No critical issues detected. Score: <span style={{ color: config.color }}>{analysis.score}/100</span> ({analysis.strength})
            </p>
          </div>
        </motion.div>
      )}

      {/* General security tips */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Lightbulb size={14} className="text-amber-400" style={{ filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.5))' }} />
          <div>
            <p className="section-label">Security Intelligence</p>
          </div>
        </div>
        <h3 className="section-title">Best Practices & Guidelines</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {GENERAL_TIPS.map((tip, i) => (
            <motion.div
              key={tip.title}
              className="p-4 rounded-lg bg-white/2 border border-white/5 space-y-2 hover:border-white/10 transition-colors duration-200 group"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{tip.icon}</span>
                <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                  {tip.title}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{tip.body}</p>
              <span className="inline-block text-2xs px-2 py-0.5 rounded bg-white/4 text-slate-600 border border-white/5">
                {tip.category}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* NIST compliance indicator */}
      {!analysis.isEmpty && (
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="section-label">Compliance Check</p>
              <h3 className="section-title mt-1">NIST SP 800-63B</h3>
            </div>
            <TrendingUp size={16} className="text-slate-600" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { rule: 'Min. 8 characters', pass: analysis.characterStats.total >= 8 },
              { rule: 'Min. 15 characters (NIST recommended)', pass: analysis.characterStats.total >= 15 },
              { rule: 'Not common password', pass: !analysis.patterns.some(p => p.type === 'common_password') },
              { rule: 'Not repetitive patterns', pass: !analysis.patterns.some(p => p.type === 'repeated_chars' || p.type === 'repeated_pattern') },
              { rule: 'Entropy ≥ 36 bits', pass: analysis.entropy >= 36 },
              { rule: 'Mixed character types', pass: analysis.categories.complexity >= 75 },
            ].map(({ rule, pass }) => (
              <div key={rule} className="flex items-center gap-2 py-1">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-xs ${pass ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                  {pass ? '✓' : '✗'}
                </div>
                <span className={`text-xs ${pass ? 'text-slate-400' : 'text-slate-600'}`}>{rule}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
