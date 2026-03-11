import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HeatMapView from './components/HeatMap/HeatMapView';
import GuardianView from './components/Guardian/GuardianView';
import FeedView from './components/Feed/FeedView';
import DashboardView from './components/Dashboard/DashboardView';
import WeatherDecoy from './components/WeatherDecoy';

type Tab = 'heatmap' | 'guardian' | 'feed' | 'dashboard';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'heatmap', label: 'Heat Map', icon: '🗺️' },
  { id: 'guardian', label: 'Guardian', icon: '🛡️' },
  { id: 'feed', label: 'Safety Pact', icon: '💬' },
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('heatmap');
  const [cloaked, setCloaked] = useState(false);
  const [density, setDensity] = useState(70);

  // Cloak mode - show weather decoy
  if (cloaked) {
    return (
      <div className="h-full w-full relative">
        <WeatherDecoy />
        <button
          onClick={() => setCloaked(false)}
          className="fixed top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer z-50"
          style={{ background: 'rgba(30,58,95,0.5)', border: '1px solid rgba(96,165,250,0.15)' }}
          title="Return to SafeHer"
        >
          <span className="text-lg" style={{ color: '#64748B' }}>👁️</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col overflow-hidden" style={{ background: 'var(--color-surface)' }}>
      {/* ===== TOP HEADER ===== */}
      <header
        className="flex items-center justify-between px-5 py-3 shrink-0"
        style={{
          background: 'linear-gradient(90deg, rgba(46,16,101,0.6), rgba(15,10,30,0.95))',
          borderBottom: '1px solid rgba(59,130,246,0.12)',
        }}
      >
        <div className="flex items-center gap-3">
          {/* Logo */}
          <motion.div
            className="w-9 h-9 rounded-xl flex items-center justify-center relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #3B82F6, #2E1065)' }}
            animate={{ boxShadow: ['0 0 10px rgba(59,130,246,0.3)', '0 0 20px rgba(59,130,246,0.5)', '0 0 10px rgba(59,130,246,0.3)'] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <span className="text-lg font-black text-white">S</span>
          </motion.div>
          <div>
            <h1 className="text-sm font-bold text-text-primary tracking-wide">SAFEHER</h1>
            <p className="text-[9px] text-text-muted uppercase tracking-[0.2em]">Workplace Safety Barometer</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Density Slider */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg glass">
            <span className="text-[10px] text-text-muted font-semibold uppercase tracking-wider">Density</span>
            <input
              type="range"
              min={10}
              max={100}
              value={density}
              onChange={e => setDensity(Number(e.target.value))}
              className="w-20 h-1 rounded appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, #EF4444, #F59E0B, #22C55E)` }}
            />
            <span className="text-xs font-bold text-electric-blue w-7 text-right">{density}%</span>
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg glass">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
            <span className="text-[10px] text-neon-green font-semibold">LIVE</span>
          </div>

          {/* Cloak Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setCloaked(true)}
            className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-colors"
            style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.25)',
            }}
            title="Cloak Mode — Hide app instantly"
          >
            <span className="text-base">👁️</span>
          </motion.button>
        </div>
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar */}
        <nav
          className="w-16 lg:w-52 shrink-0 flex flex-col py-4 px-2 lg:px-3 gap-1"
          style={{
            background: 'rgba(15,10,30,0.6)',
            borderRight: '1px solid rgba(59,130,246,0.08)',
          }}
        >
          {TABS.map(t => {
            const isActive = tab === t.id;
            return (
              <motion.button
                key={t.id}
                onClick={() => setTab(t.id)}
                whileTap={{ scale: 0.97 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                  isActive ? 'text-white' : 'text-text-muted hover:text-text-secondary'
                }`}
                style={isActive ? {
                  background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(46,16,101,0.3))',
                  border: '1px solid rgba(59,130,246,0.2)',
                  boxShadow: '0 0 12px rgba(59,130,246,0.15)',
                } : {
                  background: 'transparent',
                  border: '1px solid transparent',
                }}
              >
                <span className="text-lg">{t.icon}</span>
                <span className="hidden lg:block text-xs font-semibold">{t.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-electric-blue"
                  />
                )}
              </motion.button>
            );
          })}

          {/* Mobile density slider */}
          <div className="mt-auto md:hidden px-1">
            <span className="text-[9px] text-text-muted font-semibold uppercase tracking-wider block mb-1 text-center">Density</span>
            <input
              type="range"
              min={10}
              max={100}
              value={density}
              onChange={e => setDensity(Number(e.target.value))}
              className="w-full h-1 rounded appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, #EF4444, #F59E0B, #22C55E)` }}
            />
            <span className="text-[10px] font-bold text-electric-blue block text-center mt-0.5">{density}%</span>
          </div>

          {/* Bottom info */}
          <div className="mt-auto hidden lg:block px-1 pt-4" style={{ borderTop: '1px solid rgba(59,130,246,0.06)' }}>
            <p className="text-[9px] text-text-muted leading-relaxed">
              All data is end-to-end encrypted. Your identity is never shared.
            </p>
            <div className="flex items-center gap-1 mt-2">
              <span className="text-[9px] text-electric-blue">🔒</span>
              <span className="text-[9px] text-text-muted">Zero-Knowledge Protocol</span>
            </div>
          </div>
        </nav>

        {/* Content Area */}
        <main className="flex-1 min-w-0 p-5 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="h-full"
            >
              {tab === 'heatmap' && <HeatMapView density={density} />}
              {tab === 'guardian' && <GuardianView />}
              {tab === 'feed' && <FeedView />}
              {tab === 'dashboard' && <DashboardView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* ===== BOTTOM STATUS BAR ===== */}
      <footer
        className="flex items-center justify-between px-5 py-1.5 shrink-0"
        style={{
          background: 'rgba(15,10,30,0.8)',
          borderTop: '1px solid rgba(59,130,246,0.08)',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-[9px] text-text-muted">© SafeHer 2026</span>
          <span className="text-[9px] text-text-muted">•</span>
          <span className="text-[9px] text-text-muted">All reports anonymized</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[9px] text-text-muted">🔐 E2E Encrypted</span>
          <span className="text-[9px] text-text-muted">•</span>
          <span className="text-[9px] text-neon-green">System Secure</span>
        </div>
      </footer>
    </div>
  );
}
