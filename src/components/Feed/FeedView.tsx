import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { initialIncidents, IncidentCard } from '../../data/simulatedData';

const CATEGORY_COLORS: Record<string, string> = {
  Infrastructure: '#3B82F6',
  Misconduct: '#EF4444',
  'Safety Hazard': '#F59E0B',
  Privacy: '#8B5CF6',
  Health: '#22C55E',
  Harassment: '#EC4899',
  Security: '#06B6D4',
};

export default function FeedView() {
  const [incidents, setIncidents] = useState<IncidentCard[]>(initialIncidents);
  const [filter, setFilter] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(initialIncidents.map(i => i.category)))];

  const handleUpvote = (id: string) => {
    setIncidents(prev =>
      prev.map(inc => {
        if (inc.id !== id) return inc;
        const newUpvotes = inc.upvotes + 1;
        return {
          ...inc,
          upvotes: newUpvotes,
          isVerified: newUpvotes >= 3,
          isEscalated: newUpvotes >= 3,
        };
      })
    );
  };

  const filtered = filter === 'All' ? incidents : incidents.filter(i => i.category === filter);

  return (
    <div className="flex flex-col gap-5 h-full">
      <div>
        <h2 className="text-xl font-bold text-text-primary">The Safety Pact</h2>
        <p className="text-sm text-text-secondary mt-0.5">Anonymous incident reports • Support others by confirming shared experiences</p>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              filter === cat
                ? 'bg-electric-blue text-white'
                : 'text-text-muted hover:text-text-secondary'
            }`}
            style={filter !== cat ? { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' } : undefined}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1" style={{ minHeight: 0 }}>
        <AnimatePresence>
          {filtered.map((inc, i) => (
            <motion.div
              key={inc.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
              exit={{ opacity: 0, x: -20 }}
              className={`rounded-xl p-4 transition-all ${
                inc.isVerified ? 'glow-amber' : ''
              }`}
              style={{
                background: inc.isVerified
                  ? 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(239,68,68,0.05))'
                  : 'rgba(26,17,50,0.5)',
                border: `1px solid ${inc.isVerified ? 'rgba(245,158,11,0.3)' : 'rgba(59,130,246,0.1)'}`,
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                    style={{
                      color: CATEGORY_COLORS[inc.category] || '#94A3B8',
                      background: (CATEGORY_COLORS[inc.category] || '#94A3B8') + '18',
                    }}
                  >
                    {inc.category}
                  </span>
                  {inc.isVerified && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-warn/20 text-amber-warn"
                    >
                      ⚡ Verified Pattern
                    </motion.span>
                  )}
                  {inc.isEscalated && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-danger-red/20 text-danger-red"
                    >
                      📋 Escalated to D&I
                    </motion.span>
                  )}
                </div>
                <span className="text-[10px] text-text-muted">{inc.timestamp}</span>
              </div>

              {/* Body */}
              <p className="text-sm text-text-secondary leading-relaxed mb-3">{inc.text}</p>

              {/* Actions */}
              <div className="flex items-center justify-between">
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleUpvote(inc.id)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                  style={{
                    background: 'rgba(59,130,246,0.1)',
                    border: '1px solid rgba(59,130,246,0.2)',
                    color: '#60A5FA',
                  }}
                >
                  <span>🤝</span>
                  +1 I've felt this too
                  <span className="ml-1 px-1.5 py-0.5 rounded bg-electric-blue/20 text-electric-blue-light text-[10px] font-bold">
                    {inc.upvotes}
                  </span>
                </motion.button>

                {inc.upvotes >= 3 && (
                  <span className="text-[10px] text-amber-warn font-medium">
                    🔔 Pattern detected — under review
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
