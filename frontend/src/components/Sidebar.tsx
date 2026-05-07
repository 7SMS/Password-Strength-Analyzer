import { Shield, Activity, Hash, Clock, AlertTriangle, Zap, Key, Lightbulb, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import clsx from 'clsx';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  section: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'analyzer', label: 'Analyzer', icon: Activity, section: 'analyzer' },
  { id: 'score', label: 'Security Score', icon: Shield, section: 'score' },
  { id: 'entropy', label: 'Entropy', icon: Hash, section: 'entropy' },
  { id: 'cracktime', label: 'Crack Time', icon: Clock, section: 'cracktime' },
  { id: 'breach', label: 'Breach Detection', icon: AlertTriangle, section: 'breach' },
  { id: 'attacks', label: 'Attack Simulation', icon: Zap, section: 'attacks' },
  { id: 'generator', label: 'Generator', icon: Key, section: 'generator' },
  { id: 'tips', label: 'Security Tips', icon: Lightbulb, section: 'tips' },
];

interface SidebarProps {
  activeSection: string;
  onNavigate: (section: string) => void;
}

function SidebarContent({ activeSection, onNavigate }: SidebarProps) {
  const scrollTo = (sectionId: string) => {
    onNavigate(sectionId);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 flex-shrink-0">
            <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
              <path
                d="M16 2L4 7v9c0 7.5 5.1 14.5 12 16 6.9-1.5 12-8.5 12-16V7L16 2z"
                fill="rgba(0,212,255,0.12)"
                stroke="#00d4ff"
                strokeWidth="1.2"
              />
              <path
                d="M11 16l3.5 3.5L21 12"
                stroke="#00d4ff"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div
              className="absolute inset-0 rounded-full"
              style={{ boxShadow: '0 0 12px rgba(0,212,255,0.3)' }}
            />
          </div>
          <div>
            <span className="font-bold text-white text-lg tracking-tight">
              Cipher<span style={{ color: '#00d4ff' }}>Guard</span>
            </span>
            <div className="text-slate-600 text-2xs tracking-widest uppercase font-medium">
              Security Platform
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 h-px bg-white/5 mb-4" />

      {/* Section label */}
      <div className="px-5 mb-2">
        <span className="section-label">Navigation</span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => scrollTo(item.section)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 text-left',
                isActive
                  ? 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/20'
                  : 'text-slate-500 hover:text-slate-200 hover:bg-white/4'
              )}
            >
              <Icon
                size={15}
                className={clsx('flex-shrink-0', isActive ? 'text-cyan-400' : 'text-slate-600')}
                style={isActive ? { filter: 'drop-shadow(0 0 4px rgba(0,212,255,0.5))' } : {}}
              />
              <span>{item.label}</span>
              {isActive && (
                <div
                  className="ml-auto w-1 h-1 rounded-full bg-cyan-400"
                  style={{ boxShadow: '0 0 4px #00d4ff' }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="mt-auto px-4 pb-5 space-y-3">
        <div className="h-px bg-white/5" />
        {/* Privacy notice */}
        <div className="flex items-start gap-2 p-3 rounded-lg bg-white/2 border border-white/5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" style={{ boxShadow: '0 0 4px #10b981' }} />
          <p className="text-2xs text-slate-600 leading-relaxed">
            All analysis is performed locally. Your password is <span className="text-slate-400">never stored</span>.
          </p>
        </div>
        {/* Developer signature */}
        <div className="text-center">
          <p className="text-2xs text-slate-700 font-mono tracking-widest uppercase">
            Developed by{' '}
            <span className="text-slate-500 font-semibold">7SM</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ activeSection, onNavigate }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 fixed left-0 top-0 h-full z-30 border-r border-white/5"
        style={{ background: 'rgba(6,11,20,0.97)', backdropFilter: 'blur(20px)' }}
      >
        <SidebarContent activeSection={activeSection} onNavigate={onNavigate} />
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 h-14 flex items-center justify-between px-4 border-b border-white/5"
        style={{ background: 'rgba(4,8,16,0.95)', backdropFilter: 'blur(20px)' }}
      >
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6">
            <path d="M16 2L4 7v9c0 7.5 5.1 14.5 12 16 6.9-1.5 12-8.5 12-16V7L16 2z" fill="rgba(0,212,255,0.12)" stroke="#00d4ff" strokeWidth="1.2" />
            <path d="M11 16l3.5 3.5L21 12" stroke="#00d4ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-bold text-white text-base">Cipher<span style={{ color: '#00d4ff' }}>Guard</span></span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="lg:hidden fixed inset-0 z-40 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="lg:hidden fixed left-0 top-0 h-full w-72 z-50 flex flex-col border-r border-white/5"
              style={{ background: 'rgba(6,11,20,0.99)' }}
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              <SidebarContent
                activeSection={activeSection}
                onNavigate={(s) => { onNavigate(s); setMobileOpen(false); }}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
