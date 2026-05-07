import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Copy, Check, Eye, EyeOff, ArrowRight } from 'lucide-react';
import type { GeneratorOptions } from '../types';
import { generatePassword, calculatePasswordStrength } from '../utils/passwordGenerator';
import clsx from 'clsx';

interface PasswordGeneratorProps {
  onUse: (password: string) => void;
}

const DEFAULT_OPTIONS: GeneratorOptions = {
  length: 20,
  includeUppercase: true,
  includeLowercase: true,
  includeNumbers: true,
  includeSymbols: true,
  excludeAmbiguous: false,
  mode: 'random',
};

const MODES = [
  { id: 'random', label: 'Random', desc: 'Maximum entropy' },
  { id: 'passphrase', label: 'Passphrase', desc: 'Memorable words' },
  { id: 'pronounceable', label: 'Pronounceable', desc: 'Easy to say' },
] as const;

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer group">
      <div
        onClick={() => onChange(!checked)}
        className={clsx(
          'w-8 h-4 rounded-full transition-all duration-200 relative flex-shrink-0',
          checked ? 'bg-cyan-400/20 border border-cyan-400/40' : 'bg-white/5 border border-white/10'
        )}
      >
        <motion.div
          className="absolute top-0.5 w-3 h-3 rounded-full"
          style={{ background: checked ? '#00d4ff' : '#334155' }}
          animate={{ x: checked ? 16 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </div>
      <span className={clsx('text-xs transition-colors', checked ? 'text-slate-300' : 'text-slate-600')}>{label}</span>
    </label>
  );
}

export default function PasswordGenerator({ onUse }: PasswordGeneratorProps) {
  const [opts, setOpts] = useState<GeneratorOptions>(DEFAULT_OPTIONS);
  const [generated, setGenerated] = useState('');
  const [visible, setVisible] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const generate = useCallback(async () => {
    setIsGenerating(true);
    await new Promise(r => setTimeout(r, 100));
    setGenerated(generatePassword(opts));
    setIsGenerating(false);
    setCopied(false);
  }, [opts]);

  const copy = async () => {
    if (!generated) return;
    await navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const strength = calculatePasswordStrength(generated);
  const strengthColor = strength >= 80 ? '#00d4ff' : strength >= 60 ? '#10b981' : strength >= 40 ? '#eab308' : '#ef4444';

  return (
    <div className="glass-card p-5 space-y-5">
      <div>
        <p className="section-label">Secure Generation</p>
        <h3 className="section-title mt-1">Password Generator</h3>
      </div>

      {/* Mode selector */}
      <div className="flex gap-2">
        {MODES.map(mode => (
          <button
            key={mode.id}
            onClick={() => setOpts(o => ({ ...o, mode: mode.id }))}
            className={clsx(
              'flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all duration-200 border text-left',
              opts.mode === mode.id
                ? 'bg-cyan-400/10 border-cyan-400/30 text-cyan-400'
                : 'bg-white/3 border-white/8 text-slate-500 hover:text-slate-300 hover:bg-white/5'
            )}
          >
            <div>{mode.label}</div>
            <div className="text-2xs opacity-60 mt-0.5">{mode.desc}</div>
          </button>
        ))}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Length slider */}
        <div className="sm:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Length</span>
            <span className="text-sm font-bold font-mono text-slate-200">{opts.length} characters</span>
          </div>
          <div className="relative">
            <input
              type="range"
              min={8}
              max={64}
              value={opts.length}
              onChange={e => setOpts(o => ({ ...o, length: Number(e.target.value) }))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #00d4ff ${((opts.length - 8) / 56) * 100}%, rgba(255,255,255,0.05) ${((opts.length - 8) / 56) * 100}%)`,
              }}
            />
          </div>
        </div>

        {/* Toggles */}
        {opts.mode === 'random' && (
          <>
            <Toggle checked={opts.includeLowercase} onChange={v => setOpts(o => ({ ...o, includeLowercase: v }))} label="Lowercase (a-z)" />
            <Toggle checked={opts.includeUppercase} onChange={v => setOpts(o => ({ ...o, includeUppercase: v }))} label="Uppercase (A-Z)" />
            <Toggle checked={opts.includeNumbers} onChange={v => setOpts(o => ({ ...o, includeNumbers: v }))} label="Numbers (0-9)" />
            <Toggle checked={opts.includeSymbols} onChange={v => setOpts(o => ({ ...o, includeSymbols: v }))} label="Symbols (!@#$)" />
            <Toggle checked={opts.excludeAmbiguous} onChange={v => setOpts(o => ({ ...o, excludeAmbiguous: v }))} label="Exclude ambiguous (0,O,l,1)" />
          </>
        )}
        {opts.mode === 'passphrase' && (
          <>
            <Toggle checked={opts.includeUppercase} onChange={v => setOpts(o => ({ ...o, includeUppercase: v }))} label="Capitalize words" />
            <Toggle checked={opts.includeNumbers} onChange={v => setOpts(o => ({ ...o, includeNumbers: v }))} label="Include numbers" />
            <Toggle checked={opts.includeSymbols} onChange={v => setOpts(o => ({ ...o, includeSymbols: v }))} label="Use symbol separators" />
          </>
        )}
        {opts.mode === 'pronounceable' && (
          <>
            <Toggle checked={opts.includeUppercase} onChange={v => setOpts(o => ({ ...o, includeUppercase: v }))} label="Mixed case" />
            <Toggle checked={opts.includeNumbers} onChange={v => setOpts(o => ({ ...o, includeNumbers: v }))} label="Add numbers" />
            <Toggle checked={opts.includeSymbols} onChange={v => setOpts(o => ({ ...o, includeSymbols: v }))} label="Add symbols" />
          </>
        )}
      </div>

      {/* Generated password display */}
      <div className="relative">
        <div
          className="rounded-xl border p-4 min-h-[64px] flex items-center transition-all duration-300"
          style={{
            background: 'rgba(0,0,0,0.3)',
            borderColor: generated ? `${strengthColor}25` : 'rgba(255,255,255,0.06)',
          }}
        >
          <AnimatePresence mode="wait">
            {generated ? (
              <motion.span
                key={generated}
                className="flex-1 font-mono text-sm break-all select-all pr-2"
                style={{ color: '#e2e8f0', letterSpacing: visible ? undefined : '0.12em' }}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
              >
                {visible ? generated : '•'.repeat(generated.length)}
              </motion.span>
            ) : (
              <motion.span
                key="placeholder"
                className="flex-1 text-slate-700 text-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Click generate to create a secure password...
              </motion.span>
            )}
          </AnimatePresence>

          {generated && (
            <div className="flex items-center gap-1 flex-shrink-0 ml-2">
              <button onClick={() => setVisible(v => !v)} className="p-1.5 rounded text-slate-600 hover:text-slate-300 transition-colors">
                {visible ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button onClick={copy} className={clsx('p-1.5 rounded transition-all duration-200', copied ? 'text-emerald-400' : 'text-slate-600 hover:text-slate-300')}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          )}
        </div>

        {/* Strength bar under input */}
        {generated && (
          <motion.div
            className="mt-1.5 flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex-1 progress-track h-1">
              <div
                className="progress-fill h-1"
                style={{ width: `${strength}%`, background: strengthColor, transition: 'width 0.4s ease' }}
              />
            </div>
            <span className="text-xs font-mono flex-shrink-0" style={{ color: strengthColor }}>{strength}%</span>
          </motion.div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={generate}
          disabled={isGenerating}
          className="flex-1 btn-primary justify-center"
        >
          <motion.div
            animate={isGenerating ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 0.5, ease: 'linear', repeat: isGenerating ? Infinity : 0 }}
          >
            <RefreshCw size={14} />
          </motion.div>
          {isGenerating ? 'Generating...' : 'Generate Password'}
        </button>

        {generated && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => onUse(generated)}
            className="btn-secondary flex items-center gap-2"
            title="Use this password in the analyzer"
          >
            <ArrowRight size={14} />
            Analyze
          </motion.button>
        )}
      </div>
    </div>
  );
}
