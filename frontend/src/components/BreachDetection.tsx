import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, Loader, Shield, Search } from 'lucide-react';
import type { BreachResult } from '../types';

interface BreachDetectionProps {
  breach: BreachResult;
  onCheck: () => void;
  hasPassword: boolean;
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

export default function BreachDetection({ breach, onCheck, hasPassword }: BreachDetectionProps) {
  return (
    <div className="glass-card p-5 h-full space-y-5">
      <div>
        <p className="section-label">Data Breach Intelligence</p>
        <h3 className="section-title mt-1">Breach Detection</h3>
      </div>

      {/* Privacy badge */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/5 border border-emerald-500/15">
        <Shield size={12} className="text-emerald-400 flex-shrink-0" />
        <p className="text-xs text-emerald-400/80">
          Protected by <strong>k-anonymity</strong> — your password hash is never transmitted
        </p>
      </div>

      {/* Status display */}
      <AnimatePresence mode="wait">
        {!breach.checked && !breach.loading && (
          <motion.div
            key="idle"
            className="flex flex-col items-center justify-center py-8 text-center space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="w-14 h-14 rounded-full flex items-center justify-center border border-white/8 bg-white/3">
              <Search size={22} className="text-slate-600" />
            </div>
            <div>
              <div className="text-slate-400 text-sm font-medium">Check Have I Been Pwned</div>
              <div className="text-slate-600 text-xs mt-1">Powered by HIBP — 14B+ compromised accounts</div>
            </div>
          </motion.div>
        )}

        {breach.loading && (
          <motion.div
            key="loading"
            className="flex flex-col items-center justify-center py-8 space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="relative">
              <motion.div
                className="w-14 h-14 rounded-full border-2 border-cyan-400/20 border-t-cyan-400"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader size={16} className="text-cyan-400" />
              </div>
            </div>
            <div className="text-center">
              <div className="text-slate-400 text-sm">Checking breach database...</div>
              <div className="text-slate-600 text-xs mt-1">Querying HIBP via k-anonymity</div>
            </div>
          </motion.div>
        )}

        {breach.checked && !breach.loading && !breach.error && (
          <motion.div
            key={breach.found ? 'found' : 'clean'}
            className="space-y-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {breach.found ? (
              <div className="p-4 rounded-xl border bg-rose-500/8 border-rose-500/25 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center flex-shrink-0">
                    <AlertTriangle size={18} className="text-rose-400" />
                  </div>
                  <div>
                    <div className="text-rose-400 font-bold text-base">Password Compromised!</div>
                    <div className="text-rose-400/60 text-xs">Found in known data breaches</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 pt-2 border-t border-rose-500/15">
                  <div>
                    <div className="text-3xl font-bold font-mono text-rose-400">{formatCount(breach.count)}</div>
                    <div className="text-xs text-rose-400/60">times exposed</div>
                  </div>
                  <div className="flex-1 text-xs text-rose-400/70 leading-relaxed">
                    This password has been found in {breach.count.toLocaleString()} data breaches.
                    Change it immediately and never use it again.
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border bg-emerald-500/8 border-emerald-500/25 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                    <CheckCircle size={18} className="text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-emerald-400 font-bold text-base">Not Found in Breaches</div>
                    <div className="text-emerald-400/60 text-xs">No known exposure detected</div>
                  </div>
                </div>
                <p className="text-xs text-emerald-400/60 pt-1 border-t border-emerald-500/15">
                  This password was not found in the HIBP database of 14B+ compromised passwords.
                  This does not guarantee complete safety — use it with a strong unique password strategy.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {breach.error && (
          <motion.div
            key="error"
            className="p-4 rounded-xl border bg-amber-500/8 border-amber-500/25 text-xs text-amber-400/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <span className="font-semibold text-amber-400">Connection failed:</span> {breach.error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Check button */}
      <button
        onClick={onCheck}
        disabled={!hasPassword || breach.loading}
        className="w-full btn-primary justify-center disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
      >
        {breach.loading ? (
          <>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
              <Loader size={14} />
            </motion.div>
            Checking...
          </>
        ) : (
          <>
            <Search size={14} />
            {breach.checked ? 'Re-check Breach Database' : 'Check Breach Database'}
          </>
        )}
      </button>

      <p className="text-2xs text-slate-700 text-center">
        Powered by{' '}
        <span className="text-slate-500">Have I Been Pwned</span>
        {' '}— Troy Hunt
      </p>
    </div>
  );
}
