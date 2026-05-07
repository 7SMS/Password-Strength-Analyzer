import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingScreenProps {
  onComplete: () => void;
}

const BOOT_MESSAGES = [
  { text: 'Initializing cryptographic engine...', delay: 300 },
  { text: 'Loading NIST security guidelines...', delay: 700 },
  { text: 'Calibrating entropy analyzer...', delay: 1100 },
  { text: 'Connecting to breach database...', delay: 1500 },
  { text: 'Systems nominal. Ready.', delay: 1900 },
];

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [visibleMessages, setVisibleMessages] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    BOOT_MESSAGES.forEach(({ delay }, i) => {
      setTimeout(() => setVisibleMessages(prev => [...prev, i]), delay);
    });

    const progressInterval = setInterval(() => {
      setProgress(p => Math.min(100, p + 2));
    }, 50);

    const completeTimer = setTimeout(() => {
      setDone(true);
      setTimeout(onComplete, 600);
    }, 2500);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
          style={{ background: '#040810' }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Grid background */}
          <div className="absolute inset-0 grid-bg opacity-40" />

          {/* Ambient glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)' }}
          />

          {/* Scan line */}
          <div
            className="absolute inset-x-0 h-px pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)',
              animation: 'scanLine 3s linear infinite',
              top: '0',
            }}
          />

          {/* Main content */}
          <motion.div
            className="relative z-10 flex flex-col items-center gap-8 w-full max-w-sm px-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Shield logo */}
            <div className="relative">
              <motion.div
                className="w-20 h-20"
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="shield-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(0,212,255,0.2)" />
                      <stop offset="100%" stopColor="rgba(59,130,246,0.1)" />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <path
                    d="M40 6L8 19v20c0 18.8 13.6 36.4 32 40 18.4-3.6 32-21.2 32-40V19L40 6z"
                    fill="url(#shield-grad)"
                    stroke="#00d4ff"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    filter="url(#glow)"
                  />
                  <path
                    d="M28 41l8 8 16-18"
                    stroke="#00d4ff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#glow)"
                  />
                </svg>
              </motion.div>
              {/* Orbit ring */}
              <motion.div
                className="absolute inset-0 rounded-full border border-cyan-400/15"
                style={{ inset: '-12px' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <div
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-cyan-400"
                  style={{ boxShadow: '0 0 6px #00d4ff' }}
                />
              </motion.div>
            </div>

            {/* Brand name */}
            <div className="text-center">
              <h1 className="text-3xl font-bold tracking-tight text-white">
                Cipher
                <span className="text-glow-cyan" style={{ color: '#00d4ff' }}>Guard</span>
              </h1>
              <p className="text-slate-500 text-sm mt-1 tracking-widest uppercase font-medium">
                Password Security Platform
              </p>
            </div>

            {/* Progress bar */}
            <div className="w-full space-y-2">
              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  style={{
                    background: 'linear-gradient(90deg, #00d4ff, #3b82f6)',
                    boxShadow: '0 0 12px rgba(0,212,255,0.5)',
                  }}
                  initial={{ width: '0%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-600 font-mono">
                <span>Loading security modules</span>
                <span>{progress}%</span>
              </div>
            </div>

            {/* Boot messages */}
            <div className="w-full space-y-1.5 min-h-[120px]">
              {BOOT_MESSAGES.map((msg, i) => (
                <AnimatePresence key={i}>
                  {visibleMessages.includes(i) && (
                    <motion.div
                      className="flex items-center gap-2 text-xs font-mono"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span style={{ color: '#00d4ff' }}>›</span>
                      <span className={i === BOOT_MESSAGES.length - 1 ? 'text-emerald-400' : 'text-slate-500'}>
                        {msg.text}
                      </span>
                      {i === BOOT_MESSAGES.length - 1 && (
                        <span className="text-emerald-400 font-bold">✓</span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              ))}
            </div>

            {/* Developer signature */}
            <div className="text-center text-2xs text-slate-700 font-mono tracking-widest">
              DEVELOPED BY 7SM
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
