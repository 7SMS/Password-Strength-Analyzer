import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Zap } from 'lucide-react';
import type { PasswordAnalysis } from '../types';
import { getStrengthConfig } from '../types';

interface AttackSimulationProps {
  analysis: PasswordAnalysis;
  password: string;
}

interface AttackStep {
  id: string;
  label: string;
  description: string;
  status: 'pending' | 'running' | 'vulnerable' | 'resistant' | 'partial';
  detail: string;
}

function buildAttackSteps(analysis: PasswordAnalysis, password: string): AttackStep[] {
  const hasCommon = analysis.patterns.some(p => p.type === 'common_password');
  const hasKeyboard = analysis.patterns.some(p => p.type === 'keyboard_walk');
  const hasDict = analysis.patterns.some(p => p.type === 'dictionary_word');
  const hasLeet = analysis.patterns.some(p => p.type === 'leet_substitution');
  const hasDate = analysis.patterns.some(p => p.type === 'date_pattern');
  const hasSeq = analysis.patterns.some(p => p.type === 'sequential_chars' || p.type === 'number_sequence');
  const shortPwd = password.length < 10;

  return [
    {
      id: 'dictionary',
      label: 'Dictionary Attack',
      description: 'Checking against 10M+ common passwords',
      status: 'pending',
      detail: hasCommon
        ? 'CRITICAL: Found in common password database — instant crack'
        : 'Not found in common password dictionaries',
    },
    {
      id: 'keyboard',
      label: 'Keyboard Pattern Attack',
      description: 'Scanning for qwerty/asdf sequences',
      status: 'pending',
      detail: hasKeyboard
        ? 'WARNING: Keyboard walk pattern detected — trivially guessable'
        : 'No keyboard sequences detected',
    },
    {
      id: 'hybrid',
      label: 'Hybrid Dictionary Attack',
      description: 'Words + numbers + substitutions',
      status: 'pending',
      detail: (hasDict || hasLeet)
        ? `PARTIAL: ${hasDict ? 'Dictionary word' : ''}${hasDict && hasLeet ? ' + ' : ''}${hasLeet ? 'Leet-speak substitution' : ''} detected`
        : 'Hybrid attack vectors not detected',
    },
    {
      id: 'pattern',
      label: 'Pattern Recognition',
      description: 'Date formats, sequential numbers',
      status: 'pending',
      detail: (hasDate || hasSeq)
        ? `DETECTED: ${hasDate ? 'Date pattern' : ''}${hasDate && hasSeq ? ', ' : ''}${hasSeq ? 'Sequential pattern' : ''}`
        : 'No exploitable patterns found',
    },
    {
      id: 'bruteforce',
      label: 'Brute Force (GPU)',
      description: `100B attempts/sec — ${Math.round(analysis.entropy)} bits entropy`,
      status: 'pending',
      detail: shortPwd
        ? `VULNERABLE: Short password (${password.length} chars) susceptible to brute force`
        : `Brute force resistant — ~${analysis.crackTimes.gpuCluster.value} at GPU speeds`,
    },
    {
      id: 'statistical',
      label: 'Statistical Analysis',
      description: 'Markov chain & frequency analysis',
      status: 'pending',
      detail: analysis.categories.uniqueness < 60
        ? 'Low character diversity detected — statistical attacks more effective'
        : 'High entropy profile — statistical attacks ineffective',
    },
  ];
}

export default function AttackSimulation({ analysis, password }: AttackSimulationProps) {
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<AttackStep[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);
  const [completed, setCompleted] = useState(false);
  const abortRef = useRef(false);
  const config = getStrengthConfig(analysis.score);

  const reset = () => {
    abortRef.current = true;
    setRunning(false);
    setSteps([]);
    setCurrentStep(-1);
    setCompleted(false);
    setTimeout(() => { abortRef.current = false; }, 50);
  };

  const run = async () => {
    if (!password || running) return;
    abortRef.current = false;
    const baseSteps = buildAttackSteps(analysis, password).map(s => ({
      ...s, status: 'pending' as const
    }));
    setSteps(baseSteps);
    setCurrentStep(-1);
    setCompleted(false);
    setRunning(true);

    for (let i = 0; i < baseSteps.length; i++) {
      if (abortRef.current) break;
      setCurrentStep(i);
      setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'running' } : s));
      await new Promise(r => setTimeout(r, 400 + Math.random() * 400));
      if (abortRef.current) break;

      const step = baseSteps[i];
      const isVulnerable = step.detail.startsWith('CRITICAL') || step.detail.startsWith('WARNING');
      const isPartial = step.detail.startsWith('PARTIAL') || step.detail.startsWith('DETECTED') || step.detail.startsWith('VULNERABLE');
      const finalStatus: AttackStep['status'] = isVulnerable ? 'vulnerable' : isPartial ? 'partial' : 'resistant';
      setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: finalStatus } : s));
    }

    if (!abortRef.current) {
      setRunning(false);
      setCompleted(true);
    }
  };

  useEffect(() => { reset(); }, [password]);

  const statusConfig = {
    pending: { color: '#334155', dot: '#334155', label: 'PENDING' },
    running: { color: '#00d4ff', dot: '#00d4ff', label: 'SCANNING' },
    vulnerable: { color: '#ef4444', dot: '#ef4444', label: 'VULNERABLE' },
    partial: { color: '#f97316', dot: '#f97316', label: 'PARTIAL' },
    resistant: { color: '#10b981', dot: '#10b981', label: 'RESISTANT' },
  };

  const vulnCount = steps.filter(s => s.status === 'vulnerable' || s.status === 'partial').length;
  const resistCount = steps.filter(s => s.status === 'resistant').length;

  return (
    <div className="glass-card p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-label">Threat Intelligence</p>
          <h3 className="section-title mt-1">Attack Vector Simulation</h3>
        </div>
        <div className="flex items-center gap-2">
          {(running || completed) && (
            <button onClick={reset} className="btn-secondary py-1.5 px-3 text-xs">
              <RotateCcw size={12} />
              Reset
            </button>
          )}
          <button
            onClick={run}
            disabled={!password || running}
            className="btn-primary py-1.5 px-3 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {running ? (
              <>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}>
                  <Zap size={12} />
                </motion.div>
                Running...
              </>
            ) : (
              <>
                <Play size={12} />
                Simulate Attacks
              </>
            )}
          </button>
        </div>
      </div>

      {/* Terminal */}
      <div className="terminal space-y-0 min-h-[200px]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
            </div>
            <span className="text-slate-600 text-xs font-mono">attack_simulation.sh</span>
          </div>
          {completed && (
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-rose-400">{vulnCount} vulnerable</span>
              <span className="text-emerald-400">{resistCount} resistant</span>
            </div>
          )}
        </div>

        {steps.length === 0 ? (
          <div className="flex items-center gap-2 text-slate-700 text-xs py-6">
            <span className="text-cyan-400/50">$</span>
            <span>{password ? 'Ready to simulate. Click "Simulate Attacks" to begin.' : 'Enter a password to enable attack simulation.'}</span>
            <span className="inline-block w-2 h-3 bg-slate-700 animate-pulse" />
          </div>
        ) : (
          <div className="space-y-1">
            <div className="terminal-line text-slate-600 text-xs mb-2">
              <span style={{ color: '#00d4ff' }}>$</span>
              <span>./simulate --target [REDACTED] --mode comprehensive</span>
            </div>
            <AnimatePresence>
              {steps.map((step, i) => {
                const sc = statusConfig[step.status];
                return (
                  <motion.div
                    key={step.id}
                    className="space-y-0.5"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="terminal-line text-xs">
                      <span className="text-slate-700">[{String(i + 1).padStart(2, '0')}]</span>
                      <div className="flex items-center gap-2 flex-1">
                        <span className="text-slate-500">{step.label}</span>
                        {step.status !== 'pending' && (
                          <div className="flex items-center gap-1.5 ml-auto">
                            {step.status === 'running' && (
                              <motion.div
                                className="w-2 h-2 rounded-full"
                                style={{ background: sc.dot }}
                                animate={{ opacity: [1, 0.3, 1] }}
                                transition={{ duration: 0.8, repeat: Infinity }}
                              />
                            )}
                            <span
                              className="text-2xs font-bold tracking-wider"
                              style={{ color: sc.color }}
                            >
                              {sc.label}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    {step.status !== 'pending' && step.status !== 'running' && (
                      <motion.div
                        className="terminal-line pl-6 text-xs"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        style={{ color: sc.color, opacity: 0.7 }}
                      >
                        <span className="text-slate-700 mr-1">↳</span>
                        {step.detail}
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {completed && (
              <motion.div
                className="mt-3 pt-3 border-t border-white/5 terminal-line text-xs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <span style={{ color: '#00d4ff' }}>✓</span>
                <span className="text-slate-500">
                  Simulation complete — Overall assessment:{' '}
                  <span style={{ color: config.color, fontWeight: 700 }}>{analysis.strength}</span>
                  {' '}({analysis.score}/100)
                </span>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
