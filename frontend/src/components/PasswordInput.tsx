import { useState, useRef } from 'react';
import { Eye, EyeOff, Lock, X, Clipboard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import type { PasswordAnalysis } from '../types';
import { getStrengthConfig } from '../types';

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  analysis: PasswordAnalysis;
}

export default function PasswordInput({ value, onChange, analysis }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pasted, setPasted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const config = getStrengthConfig(analysis.score);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      onChange(text);
      setPasted(true);
      setTimeout(() => setPasted(false), 1500);
    } catch {
      // Clipboard access denied
    }
  };

  return (
    <div className="space-y-3">
      {/* Input container */}
      <div className="relative group">
        {/* Focus glow background */}
        <AnimatePresence>
          {focused && (
            <motion.div
              className="absolute -inset-px rounded-xl pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${config.color}15 0%, transparent 60%)`,
                boxShadow: `0 0 30px ${config.color}18`,
              }}
            />
          )}
        </AnimatePresence>

        {/* Main input box */}
        <div
          className={clsx(
            'relative flex items-center gap-3 rounded-xl border transition-all duration-300 px-4 py-4 bg-bg-card',
            focused ? 'border-opacity-50' : 'border-white/8',
            value ? 'border-opacity-30' : ''
          )}
          style={focused || value ? { borderColor: `${config.color}30` } : { borderColor: 'rgba(255,255,255,0.06)' }}
        >
          {/* Lock icon */}
          <Lock
            size={16}
            className="flex-shrink-0 transition-colors duration-300"
            style={{ color: focused || value ? config.color : '#475569' }}
          />

          {/* Input */}
          <input
            ref={inputRef}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Enter a password to analyze..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="flex-1 bg-transparent outline-none text-slate-200 placeholder-slate-600 font-mono text-base"
            style={{ letterSpacing: value && !visible ? '0.15em' : undefined }}
          />

          {/* Character count */}
          {value && (
            <motion.span
              key={value.length}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-xs font-mono text-slate-600 flex-shrink-0"
            >
              {value.length}
            </motion.span>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Paste */}
            <button
              onClick={handlePaste}
              title="Paste from clipboard"
              className={clsx(
                'p-1.5 rounded-lg transition-all duration-200',
                pasted ? 'text-emerald-400' : 'text-slate-600 hover:text-slate-300 hover:bg-white/5'
              )}
            >
              <Clipboard size={14} />
            </button>

            {/* Clear */}
            <AnimatePresence>
              {value && (
                <motion.button
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  onClick={() => onChange('')}
                  className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/5 transition-all duration-200"
                >
                  <X size={14} />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Toggle visibility */}
            <button
              onClick={() => setVisible(!visible)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/5 transition-all duration-200"
            >
              {visible ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Animated bottom border indicator */}
        {value && (
          <motion.div
            className="absolute bottom-0 left-4 right-4 h-px rounded-full"
            style={{ background: `linear-gradient(90deg, transparent, ${config.color}60, transparent)` }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.4 }}
          />
        )}
      </div>

      {/* Strength quick badge */}
      <AnimatePresence mode="wait">
        {value && (
          <motion.div
            key={analysis.strength}
            className="flex items-center justify-between px-1"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: config.color, boxShadow: `0 0 6px ${config.color}` }}
              />
              <span className="text-sm font-semibold" style={{ color: config.color }}>
                {analysis.strength}
              </span>
              <span className="text-slate-600 text-xs hidden sm:block">— {config.description}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-600 text-xs">Score</span>
              <motion.span
                key={analysis.score}
                className="text-sm font-bold font-mono"
                style={{ color: config.color }}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {analysis.score}
              </motion.span>
              <span className="text-slate-600 text-xs">/100</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
