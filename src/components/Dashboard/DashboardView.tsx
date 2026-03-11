import { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { sentimentHistory } from '../../data/simulatedData';

const EMOJIS = [
  { emoji: '😊', label: 'Great', color: '#22C55E' },
  { emoji: '🙂', label: 'Good', color: '#84CC16' },
  { emoji: '😐', label: 'Neutral', color: '#F59E0B' },
  { emoji: '😟', label: 'Concerned', color: '#F97316' },
  { emoji: '😨', label: 'Unsafe', color: '#EF4444' },
];

export default function DashboardView() {
  const [pollVotes, setPollVotes] = useState<Record<string, number>>({
    Great: 24, Good: 18, Neutral: 12, Concerned: 8, Unsafe: 3,
  });
  const [hasVoted, setHasVoted] = useState(false);

  const totalVotes = Object.values(pollVotes).reduce((a, b) => a + b, 0);
  const latestScore = sentimentHistory[sentimentHistory.length - 1].score;
  const totalReports = sentimentHistory.reduce((sum, d) => sum + d.reports, 0);
  const totalResolved = sentimentHistory.reduce((sum, d) => sum + d.resolved, 0);

  const vote = (label: string) => {
    if (hasVoted) return;
    setPollVotes(prev => ({ ...prev, [label]: prev[label] + 1 }));
    setHasVoted(true);
  };

  return (
    <div className="flex flex-col gap-6 h-full overflow-y-auto pr-1">
      <div>
        <h2 className="text-xl font-bold text-text-primary">Culture Pulse Dashboard</h2>
        <p className="text-sm text-text-secondary mt-0.5">Employer analytics • 30-day sentiment overview and live pulse polling</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Current Score', value: latestScore, color: '#3B82F6', icon: '📊' },
          { label: 'Reports (30d)', value: totalReports, color: '#F59E0B', icon: '📋' },
          { label: 'Resolved', value: totalResolved, color: '#22C55E', icon: '✅' },
          { label: 'Response Rate', value: `${Math.round((totalResolved / totalReports) * 100)}%`, color: '#8B5CF6', icon: '⚡' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: i * 0.1 } }}
            className="glass rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{stat.icon}</span>
              <span className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Sentiment Chart */}
      <div className="glass rounded-xl p-5">
        <h3 className="text-sm font-bold text-text-primary mb-4">📈 Safety Sentiment — 30 Day Trend</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sentimentHistory}>
              <defs>
                <linearGradient id="sentimentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2E2452" />
              <XAxis
                dataKey="date"
                tick={{ fill: '#64748B', fontSize: 10 }}
                axisLine={{ stroke: '#2E2452' }}
                tickLine={false}
                interval={4}
              />
              <YAxis
                domain={[40, 100]}
                tick={{ fill: '#64748B', fontSize: 10 }}
                axisLine={{ stroke: '#2E2452' }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: '#1A1132',
                  border: '1px solid rgba(59,130,246,0.3)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#F1F5F9',
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#3B82F6"
                strokeWidth={2}
                fill="url(#sentimentGrad)"
                dot={false}
                activeDot={{ r: 4, fill: '#3B82F6', stroke: '#fff', strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="reports"
                stroke="#F59E0B"
                strokeWidth={1.5}
                dot={false}
                strokeDasharray="4 4"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded bg-electric-blue" />
            <span className="text-[10px] text-text-muted">Sentiment Score</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded bg-amber-warn" style={{ borderStyle: 'dashed' }} />
            <span className="text-[10px] text-text-muted">Reports</span>
          </div>
        </div>
      </div>

      {/* Emoji Pulse Poll */}
      <div className="glass rounded-xl p-5">
        <h3 className="text-sm font-bold text-text-primary mb-1">🗳️ Quick Pulse Poll</h3>
        <p className="text-xs text-text-secondary mb-4">How safe do you feel at work today? (Anonymous)</p>

        <div className="flex gap-3 justify-center flex-wrap">
          {EMOJIS.map(({ emoji, label, color }) => {
            const votes = pollVotes[label];
            const pct = Math.round((votes / (totalVotes + (hasVoted ? 1 : 0))) * 100);
            return (
              <motion.button
                key={label}
                whileHover={{ scale: hasVoted ? 1 : 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => vote(label)}
                disabled={hasVoted}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all cursor-pointer min-w-[72px]"
                style={{
                  background: hasVoted ? `${color}10` : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${hasVoted ? color + '30' : 'rgba(255,255,255,0.06)'}`,
                }}
              >
                <span className="text-2xl">{emoji}</span>
                <span className="text-[10px] font-semibold" style={{ color }}>{label}</span>
                {hasVoted && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex flex-col items-center"
                  >
                    <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
                    <span className="text-[9px] text-text-muted">{votes} votes</span>
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>

        {hasVoted && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-xs text-neon-green mt-3"
          >
            ✅ Thank you! Your anonymous response has been recorded.
          </motion.p>
        )}
      </div>
    </div>
  );
}
