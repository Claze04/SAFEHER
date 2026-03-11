import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GuardianView() {
  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      <SilentWalkTimer />
      <WhisperReport />
    </div>
  );
}

// ===== Silent Walk Timer =====
function SilentWalkTimer() {
  const [totalSeconds, setTotalSeconds] = useState(300); // 5 minutes
  const [isRunning, setIsRunning] = useState(false);
  const [alertTriggered, setAlertTriggered] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning && totalSeconds > 0) {
      intervalRef.current = window.setInterval(() => {
        setTotalSeconds(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setAlertTriggered(true);
            if (intervalRef.current) clearInterval(intervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const progress = totalSeconds / 300;

  const reset = () => {
    setTotalSeconds(300);
    setIsRunning(false);
    setAlertTriggered(false);
  };

  return (
    <div className="flex-1 glass rounded-2xl p-6 flex flex-col">
      <h3 className="text-lg font-bold text-text-primary mb-1">🚶‍♀️ Silent Walk Mode</h3>
      <p className="text-xs text-text-secondary mb-6">
        Activate when walking alone. If you don't check in, your guardians are alerted.
      </p>

      {/* Phone Frame */}
      <div className="flex-1 flex items-center justify-center">
        <div className="w-64 rounded-[2rem] p-1 relative" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2E1065 100%)' }}>
          <div className="bg-surface rounded-[1.8rem] px-6 py-8 flex flex-col items-center gap-5">
            {/* Notch */}
            <div className="w-24 h-1.5 rounded-full bg-border" />

            {/* Timer Circle */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#2E2452" strokeWidth="6" />
                <motion.circle
                  cx="60" cy="60" r="52" fill="none"
                  stroke={alertTriggered ? '#EF4444' : totalSeconds <= 60 ? '#F59E0B' : '#3B82F6'}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - progress) }}
                  transition={{ duration: 0.5 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-text-primary font-mono">
                  {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </span>
                <span className="text-[10px] text-text-muted mt-1">
                  {alertTriggered ? 'ALERT SENT' : isRunning ? 'ACTIVE' : 'READY'}
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-2.5 w-full">
              {!alertTriggered ? (
                <>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsRunning(!isRunning)}
                    className="w-full py-3 rounded-xl font-semibold text-sm text-white cursor-pointer"
                    style={{ background: isRunning ? '#F59E0B' : '#3B82F6' }}
                  >
                    {isRunning ? '⏸ Pause' : '▶ Start Walk'}
                  </motion.button>
                  {isRunning && (
                    <motion.button
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={reset}
                      className="w-full py-3 rounded-xl font-semibold text-sm text-white cursor-pointer"
                      style={{ background: '#22C55E' }}
                    >
                      ✅ I'm Safe — Check In
                    </motion.button>
                  )}
                </>
              ) : (
                <motion.button
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={reset}
                  className="w-full py-3 rounded-xl font-semibold text-sm text-white cursor-pointer bg-danger-red"
                >
                  🔄 Reset Timer
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Guardian Alert */}
      <AnimatePresence>
        {alertTriggered && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-4 p-4 rounded-xl glow-red"
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)' }}
          >
            <p className="text-danger-red font-bold text-sm">🚨 Guardian Alert Triggered!</p>
            <p className="text-xs text-text-secondary mt-1">
              Alert sent to 3 trusted contacts with your last known location. Emergency services will be contacted in 30 seconds.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ===== Whisper Report =====
function WhisperReport() {
  const [stage, setStage] = useState<'idle' | 'recording' | 'processing' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [waveform, setWaveform] = useState<number[]>(Array(24).fill(4));
  const waveIntervalRef = useRef<number | null>(null);

  const startRecording = () => {
    setStage('recording');
    setProgress(0);
    // Simulate waveform
    waveIntervalRef.current = window.setInterval(() => {
      setWaveform(prev => prev.map(() => Math.random() * 28 + 4));
    }, 100);
  };

  const stopRecording = () => {
    if (waveIntervalRef.current) clearInterval(waveIntervalRef.current);
    setWaveform(Array(24).fill(4));
    setStage('processing');
    // Simulate processing
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 8 + 2;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setTimeout(() => setStage('done'), 500);
      }
      setProgress(Math.min(100, Math.round(p)));
    }, 150);
  };

  const reset = () => {
    setStage('idle');
    setProgress(0);
  };

  const anonymizedText =
    "I was working late last Thursday when a senior faculty member made me feel very uncomfortable in the University Building near the main elevator. They said things that were highly inappropriate about my appearance and I felt I couldn't speak up.";

  return (
    <div className="flex-1 glass rounded-2xl p-6 flex flex-col">
      <h3 className="text-lg font-bold text-text-primary mb-1">🎙️ Whisper Report</h3>
      <p className="text-xs text-text-secondary mb-6">
        Record your experience. All voice identifiers will be stripped before submission.
      </p>

      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <AnimatePresence mode="wait">
          {stage === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center gap-4"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startRecording}
                className="w-20 h-20 rounded-full flex items-center justify-center cursor-pointer glow-blue"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #2E1065)' }}
              >
                <span className="text-3xl">🎤</span>
              </motion.button>
              <span className="text-sm text-text-secondary">Tap to start recording</span>
            </motion.div>
          )}

          {stage === 'recording' && (
            <motion.div
              key="recording"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 w-full"
            >
              {/* Waveform */}
              <div className="flex items-center gap-1 h-12">
                {waveform.map((h, i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 rounded-full"
                    style={{ backgroundColor: '#EF4444' }}
                    animate={{ height: h }}
                    transition={{ duration: 0.1 }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-danger-red animate-pulse" />
                <span className="text-sm text-danger-red font-semibold">Recording...</span>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={stopRecording}
                className="px-6 py-2.5 rounded-xl bg-danger-red text-white font-semibold text-sm cursor-pointer"
              >
                ⏹ Stop Recording
              </motion.button>
            </motion.div>
          )}

          {stage === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 w-full max-w-xs"
            >
              <div className="text-2xl">🔒</div>
              <p className="text-sm font-semibold text-electric-blue">Stripping Voice Identifiers</p>
              <div className="w-full h-3 rounded-full bg-surface-overlay overflow-hidden">
                <motion.div
                  className="h-full rounded-full stripe-animate"
                  style={{ background: 'linear-gradient(90deg, #3B82F6, #60A5FA)' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
              <span className="text-xs text-text-muted">{progress}% — Removing pitch, tone, accent markers...</span>
            </motion.div>
          )}

          {stage === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 w-full"
            >
              <div className="flex items-center gap-2 text-neon-green">
                <span className="text-xl">✅</span>
                <span className="text-sm font-bold">Voice Identifiers Removed</span>
              </div>
              <div className="w-full p-4 rounded-xl glass text-sm text-text-secondary leading-relaxed">
                <p className="text-[10px] uppercase tracking-wider text-text-muted mb-2 font-semibold">Anonymized Transcript</p>
                {anonymizedText}
              </div>
              <div className="flex gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  className="px-5 py-2 rounded-xl bg-electric-blue text-white font-semibold text-sm cursor-pointer"
                >
                  📤 Submit Report
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={reset}
                  className="px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.05)', color: '#94A3B8', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  🔄 Re-record
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
