import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LoadingScreen from './components/LoadingScreen';
import Sidebar from './components/Sidebar';
import PasswordInput from './components/PasswordInput';
import StrengthMeter from './components/StrengthMeter';
import PasswordHeatmap from './components/PasswordHeatmap';
import SecurityScore from './components/SecurityScore';
import EntropyCard from './components/EntropyCard';
import CrackTimeCard from './components/CrackTimeCard';
import BreachDetection from './components/BreachDetection';
import AttackSimulation from './components/AttackSimulation';
import PasswordGenerator from './components/PasswordGenerator';
import SecurityTips from './components/SecurityTips';
import { usePasswordAnalysis } from './hooks/usePasswordAnalysis';
import { useBreachDetection } from './hooks/useBreachDetection';
import { getStrengthConfig } from './types';

const SECTIONS = [
  'analyzer',
  'score',
  'entropy',
  'cracktime',
  'breach',
  'attacks',
  'generator',
  'tips',
];

function SectionHeading({ id, label, sublabel }: { id: string; label: string; sublabel?: string }) {
  return (
    <div id={id} className="flex items-end gap-4 mb-5 scroll-mt-6">
      <div className="flex-1">
        <h2 className="text-xl font-bold text-slate-100">{label}</h2>
        {sublabel && <p className="text-slate-500 text-sm mt-0.5">{sublabel}</p>}
      </div>
      <div className="h-px flex-1 bg-white/5 mb-1.5" />
    </div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [activeSection, setActiveSection] = useState('analyzer');
  const mainRef = useRef<HTMLDivElement>(null);

  const analysis = usePasswordAnalysis(password);
  const { result: breach, check: checkBreach, reset: resetBreach } = useBreachDetection();

  // Track active section from scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { threshold: 0.3, rootMargin: '-60px 0px -60% 0px' }
    );

    SECTIONS.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [loading]);

  // Reset breach when password changes
  useEffect(() => { resetBreach(); }, [password]);

  const config = getStrengthConfig(analysis.score);

  return (
    <>
      <AnimatePresence>
        {loading && <LoadingScreen onComplete={() => setLoading(false)} />}
      </AnimatePresence>

      {!loading && (
        <div className="min-h-screen grid-bg">
          {/* Background ambient */}
          <div
            className="fixed top-0 left-1/2 -translate-x-1/4 w-[600px] h-[400px] pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at 50% 0%, rgba(0,212,255,0.04) 0%, transparent 60%)',
              transition: 'all 0.5s ease',
            }}
          />

          <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />

          {/* Main content */}
          <main
            ref={mainRef}
            className="lg:ml-64 min-h-screen pt-14 lg:pt-0"
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 lg:py-8 space-y-10">

              {/* ── HERO HEADER ── */}
              <motion.div
                className="pt-2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="section-label tracking-widest">CipherGuard Platform</span>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" style={{ boxShadow: '0 0 4px #10b981' }} />
                    <span className="text-2xs text-emerald-400 font-medium">Systems Online</span>
                  </div>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  Password Security{' '}
                  <span style={{ color: '#00d4ff', textShadow: '0 0 20px rgba(0,212,255,0.3)' }}>Analyzer</span>
                </h1>
                <p className="text-slate-500 text-sm mt-1.5 max-w-xl">
                  Enterprise-grade password analysis using real cryptographic methodologies, breach intelligence, and attack simulation.
                </p>
              </motion.div>

              {/* ── SECTION 1: ANALYZER ── */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div id="analyzer" className="scroll-mt-6 space-y-4">
                  <PasswordInput value={password} onChange={setPassword} analysis={analysis} />
                  {(password || !analysis.isEmpty) && (
                    <motion.div
                      className="glass-card p-4"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <StrengthMeter analysis={analysis} />
                    </motion.div>
                  )}
                  <PasswordHeatmap password={password} analysis={analysis} />
                </div>
              </motion.section>

              {/* ── SECTION 2: SECURITY SCORE ── */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
              >
                <SectionHeading
                  id="score"
                  label="Security Score"
                  sublabel="Multi-dimensional password strength assessment"
                />
                <SecurityScore analysis={analysis} breach={breach} />
              </motion.section>

              {/* ── SECTION 3-5: ANALYSIS CARDS ── */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <SectionHeading
                  id="entropy"
                  label="Deep Analysis"
                  sublabel="Entropy, crack time, and breach intelligence"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <EntropyCard analysis={analysis} password={password} />
                  <div id="cracktime" className="scroll-mt-6">
                    <CrackTimeCard analysis={analysis} />
                  </div>
                  <div id="breach" className="scroll-mt-6">
                    <BreachDetection
                      breach={breach}
                      onCheck={() => checkBreach(password)}
                      hasPassword={!!password}
                    />
                  </div>
                </div>
              </motion.section>

              {/* ── SECTION 6: ATTACK SIMULATION ── */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
              >
                <SectionHeading
                  id="attacks"
                  label="Attack Simulation"
                  sublabel="Real-world attack vector analysis"
                />
                <AttackSimulation analysis={analysis} password={password} />
              </motion.section>

              {/* ── SECTION 7: GENERATOR ── */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <SectionHeading
                  id="generator"
                  label="Password Generator"
                  sublabel="Cryptographically secure password generation"
                />
                <PasswordGenerator onUse={setPassword} />
              </motion.section>

              {/* ── SECTION 8: TIPS ── */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
              >
                <SectionHeading
                  id="tips"
                  label="Security Intelligence"
                  sublabel="Recommendations, vulnerability report, and best practices"
                />
                <SecurityTips analysis={analysis} />
              </motion.section>

              {/* ── FOOTER ── */}
              <footer className="pt-6 pb-8 border-t border-white/5">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-700">
                  <div className="flex items-center gap-3">
                    <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 opacity-40">
                      <path d="M10 1.5L2 4.5v6c0 4.7 3.2 9.1 8 10 4.8-0.9 8-5.3 8-10v-6L10 1.5z" stroke="#00d4ff" strokeWidth="1" />
                    </svg>
                    <span>CipherGuard v1.0.0</span>
                    <span>·</span>
                    <span>Passwords never stored or transmitted</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span>Developed by</span>
                    <span className="text-slate-500 font-semibold tracking-wider font-mono">7SM</span>
                    <span className="text-slate-600">·</span>
                    <span>Powered by HIBP, zxcvbn</span>
                  </div>
                </div>
              </footer>
            </div>
          </main>
        </div>
      )}
    </>
  );
}
