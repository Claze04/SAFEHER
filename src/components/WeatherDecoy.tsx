import { motion } from 'framer-motion';
import { weatherData } from '../data/simulatedData';

export default function WeatherDecoy() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full w-full flex flex-col"
      style={{ background: '#0F172A', color: '#E2E8F0', fontFamily: 'Inter, sans-serif' }}
    >
      {/* Header */}
      <div className="p-6" style={{ background: 'linear-gradient(135deg, #1E3A5F, #0F172A)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#E2E8F0' }}>☁️ Weather Today</h1>
            <p className="text-sm" style={{ color: '#94A3B8' }}>{weatherData.city} • Local Forecast</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold" style={{ color: '#60A5FA' }}>{weatherData.temp}°C</p>
            <p className="text-sm" style={{ color: '#94A3B8' }}>{weatherData.condition}</p>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="p-6 flex-1">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-xl" style={{ background: 'rgba(30,58,95,0.4)', border: '1px solid rgba(96,165,250,0.1)' }}>
            <p className="text-xs" style={{ color: '#64748B' }}>Humidity</p>
            <p className="text-lg font-bold" style={{ color: '#60A5FA' }}>💧 {weatherData.humidity}%</p>
          </div>
          <div className="p-4 rounded-xl" style={{ background: 'rgba(30,58,95,0.4)', border: '1px solid rgba(96,165,250,0.1)' }}>
            <p className="text-xs" style={{ color: '#64748B' }}>Wind</p>
            <p className="text-lg font-bold" style={{ color: '#60A5FA' }}>🌬️ {weatherData.wind}</p>
          </div>
        </div>

        {/* 5-Day Forecast */}
        <h3 className="text-sm font-semibold mb-3" style={{ color: '#94A3B8' }}>5-Day Forecast</h3>
        <div className="flex gap-3">
          {weatherData.forecast.map(day => (
            <div
              key={day.day}
              className="flex-1 flex flex-col items-center gap-1 p-3 rounded-xl"
              style={{ background: 'rgba(30,58,95,0.3)', border: '1px solid rgba(96,165,250,0.08)' }}
            >
              <span className="text-xs font-semibold" style={{ color: '#94A3B8' }}>{day.day}</span>
              <span className="text-2xl">{day.icon}</span>
              <span className="text-sm font-bold" style={{ color: '#E2E8F0' }}>{day.high}°</span>
              <span className="text-xs" style={{ color: '#475569' }}>{day.low}°</span>
            </div>
          ))}
        </div>

        {/* Fake news ticker */}
        <div className="mt-8 p-4 rounded-xl" style={{ background: 'rgba(30,58,95,0.3)', border: '1px solid rgba(96,165,250,0.08)' }}>
          <p className="text-xs font-semibold mb-2" style={{ color: '#64748B' }}>📰 Corporate Newsletter</p>
          <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>
            The annual company picnic is scheduled for March 28th at Central Park. Please RSVP by Friday.
            New parking passes are available at the front desk. Remember to update your emergency contact information.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
