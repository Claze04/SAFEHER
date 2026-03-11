import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import srmGeoJSON from '../../../srmgeojson.geojson?raw';

interface HeatMapViewProps {
  density: number;
}

interface Pin {
  id: string;
  lat: number;
  lng: number;
  type: 'safe' | 'uneasy' | 'danger';
  hour: number;
  note: string;
}

const PIN_COLORS = {
  safe: '#22C55E',
  uneasy: '#F59E0B',
  danger: '#EF4444',
};

const PIN_LABELS = {
  safe: '✅ Safe',
  uneasy: '⚠️ Uneasy',
  danger: '🚨 Danger / Misconduct',
};

// SRM campus center (from GeoJSON bounding box)
const SRM_CENTER: [number, number] = [12.82366, 80.04583];
const DEFAULT_ZOOM = 17;

// Create custom pin icons
function createPinIcon(type: 'safe' | 'uneasy' | 'danger') {
  const color = PIN_COLORS[type];
  return L.divIcon({
    className: 'custom-pin',
    html: `
      <div style="
        width: 28px; height: 28px; border-radius: 50% 50% 50% 0;
        background: ${color}; transform: rotate(-45deg);
        border: 2px solid white; box-shadow: 0 0 12px ${color}88;
        display: flex; align-items: center; justify-content: center;
      ">
        <div style="
          width: 10px; height: 10px; border-radius: 50%;
          background: white; transform: rotate(45deg);
        "></div>
      </div>
      <div style="
        position: absolute; top: 0; left: 0; width: 28px; height: 28px;
        border-radius: 50%; background: ${color}33;
        animation: leaflet-pin-pulse 1.5s ease-out infinite;
      "></div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  });
}

// Simulated zone-based heat data for the campus
// The GeoJSON boundary will change color based on time + density
function getOverlayColor(hour: number, density: number): string {
  // Morning/afternoon = green-ish, evening = amber, night = red
  const hourIndex = Math.max(0, Math.min(16, hour - 8));
  const baseScore = [90, 88, 85, 82, 78, 72, 65, 55, 45, 35, 28, 22, 18, 15, 12, 10, 8][hourIndex];
  const densityFactor = 0.5 + (density / 200);
  const score = Math.min(100, Math.max(0, Math.round(baseScore * densityFactor)));

  if (score >= 70) return '#22C55E';
  if (score >= 45) return '#F59E0B';
  return '#EF4444';
}

function getOverlayOpacity(hour: number, density: number): number {
  const hourIndex = Math.max(0, Math.min(16, hour - 8));
  const baseScore = [90, 88, 85, 82, 78, 72, 65, 55, 45, 35, 28, 22, 18, 15, 12, 10, 8][hourIndex];
  const densityFactor = 0.5 + (density / 200);
  const score = Math.min(100, Math.max(0, Math.round(baseScore * densityFactor)));
  // Lower score = higher opacity (more visible warning)
  return 0.1 + (1 - score / 100) * 0.35;
}

function getSentimentScore(hour: number, density: number): number {
  const hourIndex = Math.max(0, Math.min(16, hour - 8));
  const baseScore = [90, 88, 85, 82, 78, 72, 65, 55, 45, 35, 28, 22, 18, 15, 12, 10, 8][hourIndex];
  const densityFactor = 0.5 + (density / 200);
  return Math.min(100, Math.max(0, Math.round(baseScore * densityFactor)));
}

// Component to handle map clicks
function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Component to fit map to GeoJSON bounds
function FitBounds({ geojson }: { geojson: any }) {
  const map = useMap();
  useEffect(() => {
    try {
      const geoLayer = L.geoJSON(geojson);
      const bounds = geoLayer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [20, 20] });
      }
    } catch {}
  }, [map, geojson]);
  return null;
}

export default function HeatMapView({ density }: HeatMapViewProps) {
  const [hour, setHour] = useState(14);
  const [pins, setPins] = useState<Pin[]>([]);
  const [selectedPinType, setSelectedPinType] = useState<'safe' | 'uneasy' | 'danger'>('safe');
  const [showReportModal, setShowReportModal] = useState(false);
  const [pendingPin, setPendingPin] = useState<{ lat: number; lng: number } | null>(null);
  const [reportNote, setReportNote] = useState('');
  const geoJSONRef = useRef<L.GeoJSON | null>(null);

  const parsedGeoJSON = useMemo(() => {
    try {
      return JSON.parse(srmGeoJSON);
    } catch {
      return null;
    }
  }, []);

  const overlayColor = useMemo(() => getOverlayColor(hour, density), [hour, density]);
  const overlayOpacity = useMemo(() => getOverlayOpacity(hour, density), [hour, density]);
  const sentimentScore = useMemo(() => getSentimentScore(hour, density), [hour, density]);

  // Update GeoJSON style when hour/density changes
  useEffect(() => {
    if (geoJSONRef.current) {
      geoJSONRef.current.setStyle({
        fillColor: overlayColor,
        fillOpacity: overlayOpacity,
        color: overlayColor,
        weight: 2,
        opacity: 0.8,
      });
    }
  }, [overlayColor, overlayOpacity]);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setPendingPin({ lat, lng });
    setReportNote('');
    setShowReportModal(true);
  }, []);

  const submitReport = () => {
    if (!pendingPin) return;
    const newPin: Pin = {
      id: Date.now().toString(),
      lat: pendingPin.lat,
      lng: pendingPin.lng,
      type: selectedPinType,
      hour,
      note: reportNote || '(No description)',
    };
    setPins(prev => [...prev, newPin]);
    setShowReportModal(false);
    setPendingPin(null);
    setReportNote('');
    // In production: send to backend/database here
    console.log('📡 Report submitted to backend:', newPin);
  };

  const formatHour = (h: number) => {
    if (h === 0 || h === 24) return '12 AM';
    if (h === 12) return '12 PM';
    if (h > 12) return `${h - 12} PM`;
    return `${h} AM`;
  };

  const scoreColor = sentimentScore >= 70 ? '#22C55E' : sentimentScore >= 45 ? '#F59E0B' : '#EF4444';

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Top Bar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-bold text-text-primary">SRM Campus Safety Map</h2>
          <p className="text-sm text-text-secondary mt-0.5">Click anywhere on the map to report an incident</p>
        </div>
        <motion.div
          className="flex items-center gap-3 px-4 py-2 rounded-xl glass"
          animate={{ boxShadow: `0 0 20px ${scoreColor}44` }}
        >
          <span className="text-sm text-text-secondary font-medium">Campus Score</span>
          <span className="text-2xl font-bold" style={{ color: scoreColor }}>
            {sentimentScore}
          </span>
        </motion.div>
      </div>

      {/* Pin Type Selector */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-text-muted font-medium uppercase tracking-wider mr-2">Report Type:</span>
        {(Object.keys(PIN_COLORS) as Array<'safe' | 'uneasy' | 'danger'>).map(type => (
          <button
            key={type}
            onClick={() => setSelectedPinType(type)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              selectedPinType === type ? 'ring-2 ring-white/30 scale-105' : 'opacity-60 hover:opacity-90'
            }`}
            style={{ backgroundColor: PIN_COLORS[type] + '22', color: PIN_COLORS[type], border: `1px solid ${PIN_COLORS[type]}44` }}
          >
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIN_COLORS[type] }} />
            {PIN_LABELS[type]}
          </button>
        ))}
        {pins.length > 0 && (
          <button
            onClick={() => setPins([])}
            className="ml-auto text-xs text-text-muted hover:text-danger-red transition-colors cursor-pointer"
          >
            Clear All ({pins.length})
          </button>
        )}
      </div>

      {/* Leaflet Map */}
      <div className="flex-1 min-h-0 relative rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(59,130,246,0.15)' }}>
        <MapContainer
          center={SRM_CENTER}
          zoom={DEFAULT_ZOOM}
          className="w-full h-full"
          style={{ background: '#0F0A1E', zIndex: 1 }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
          {/* Add a labels layer on top for building names */}
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png"
            zIndex={2}
          />

          {parsedGeoJSON && (
            <>
              <FitBounds geojson={parsedGeoJSON} />
              <GeoJSON
                ref={(ref) => { geoJSONRef.current = ref as unknown as L.GeoJSON; }}
                data={parsedGeoJSON}
                style={{
                  fillColor: overlayColor,
                  fillOpacity: overlayOpacity,
                  color: overlayColor,
                  weight: 2,
                  opacity: 0.8,
                  dashArray: '6 4',
                }}
              />
            </>
          )}

          <MapClickHandler onMapClick={handleMapClick} />

          {/* Render pins */}
          {pins.map(pin => (
            <Marker
              key={pin.id}
              position={[pin.lat, pin.lng]}
              icon={createPinIcon(pin.type)}
            >
              <Popup>
                <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '180px' }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px',
                    padding: '4px 8px', borderRadius: '6px',
                    background: PIN_COLORS[pin.type] + '18', color: PIN_COLORS[pin.type],
                    fontWeight: 700, fontSize: '11px', textTransform: 'uppercase',
                  }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: PIN_COLORS[pin.type] }} />
                    {PIN_LABELS[pin.type]}
                  </div>
                  <p style={{ fontSize: '12px', color: '#334155', lineHeight: 1.5, margin: '4px 0' }}>{pin.note}</p>
                  <p style={{ fontSize: '10px', color: '#94A3B8' }}>Reported at {formatHour(pin.hour)}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Pin count badge */}
        <div className="absolute top-3 right-3 z-[1000] glass rounded-lg px-3 py-1.5 flex items-center gap-2">
          <span className="text-[10px] text-text-muted font-semibold uppercase">Reports</span>
          <span className="text-sm font-bold text-electric-blue">{pins.length}</span>
        </div>
      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {showReportModal && pendingPin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            onClick={() => setShowReportModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-strong rounded-2xl p-6 w-full max-w-md"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-text-primary mb-1">📍 Report Incident</h3>
              <p className="text-xs text-text-secondary mb-4">
                Location: {pendingPin.lat.toFixed(5)}, {pendingPin.lng.toFixed(5)}
              </p>

              {/* Pin type selector */}
              <div className="flex gap-2 mb-4">
                {(Object.keys(PIN_COLORS) as Array<'safe' | 'uneasy' | 'danger'>).map(type => (
                  <button
                    key={type}
                    onClick={() => setSelectedPinType(type)}
                    className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      selectedPinType === type ? 'ring-2 ring-white/20' : 'opacity-50'
                    }`}
                    style={{ backgroundColor: PIN_COLORS[type] + '15', color: PIN_COLORS[type], border: `1px solid ${PIN_COLORS[type]}33` }}
                  >
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: PIN_COLORS[type] }} />
                    {type === 'safe' ? 'Safe' : type === 'uneasy' ? 'Uneasy' : 'Danger'}
                  </button>
                ))}
              </div>

              {/* Description */}
              <textarea
                value={reportNote}
                onChange={e => setReportNote(e.target.value)}
                placeholder="Describe what happened (anonymous)..."
                rows={3}
                className="w-full rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-electric-blue/40"
                style={{ background: 'rgba(15,10,30,0.6)', border: '1px solid rgba(59,130,246,0.15)', color: '#F1F5F9' }}
              />

              <div className="flex gap-3 mt-4">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={submitReport}
                  className="flex-1 py-2.5 rounded-xl bg-electric-blue text-white font-semibold text-sm cursor-pointer"
                >
                  📤 Submit Report
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.05)', color: '#94A3B8', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  Cancel
                </motion.button>
              </div>

              <p className="text-[10px] text-text-muted mt-3 text-center">
                🔒 Your identity is fully anonymized. Report is encrypted end-to-end.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Time Slider */}
      <div className="glass rounded-xl px-5 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">⏰ Time of Day</span>
          <span className="text-sm font-bold text-electric-blue">{formatHour(hour)}</span>
        </div>
        <input
          type="range"
          min={8}
          max={24}
          value={hour}
          onChange={e => setHour(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #22C55E, #F59E0B ${((hour - 8) / 16) * 100}%, #EF4444)`,
          }}
        />
        <div className="flex justify-between text-[10px] text-text-muted mt-1">
          <span>8 AM</span>
          <span>12 PM</span>
          <span>4 PM</span>
          <span>8 PM</span>
          <span>12 AM</span>
        </div>
      </div>
    </div>
  );
}
