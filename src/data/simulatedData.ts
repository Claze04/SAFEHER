// Simulated data for the Workplace Safety Barometer

export interface ZoneData {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  baseScore: number; // 0-100 safety sentiment
  hourlyScores: number[]; // 17 entries for 8AM-12AM
}

export interface Pin {
  id: string;
  x: number;
  y: number;
  type: 'safe' | 'uneasy' | 'danger';
  zoneId: string;
  hour: number;
}

export interface IncidentCard {
  id: string;
  text: string;
  category: string;
  timestamp: string;
  upvotes: number;
  isVerified: boolean;
  isEscalated: boolean;
}

// Floor plan zones
export const zones: ZoneData[] = [
  {
    id: 'lobby', name: 'Main Lobby', x: 20, y: 30, width: 180, height: 120,
    baseScore: 85,
    hourlyScores: [90, 88, 85, 82, 80, 78, 72, 65, 55, 42, 35, 30, 25, 20, 18, 15, 12],
  },
  {
    id: 'hallway-a', name: 'Hallway A', x: 200, y: 30, width: 80, height: 120,
    baseScore: 70,
    hourlyScores: [80, 78, 75, 72, 70, 65, 58, 48, 38, 30, 25, 22, 18, 15, 12, 10, 8],
  },
  {
    id: 'conf-room', name: 'Conference Room', x: 280, y: 30, width: 160, height: 55,
    baseScore: 92,
    hourlyScores: [95, 93, 92, 90, 88, 85, 80, 70, 60, 50, 45, 40, 35, 30, 28, 25, 20],
  },
  {
    id: 'break-room', name: 'Break Room', x: 280, y: 95, width: 160, height: 55,
    baseScore: 78,
    hourlyScores: [85, 82, 78, 75, 72, 68, 60, 50, 40, 32, 28, 25, 20, 18, 15, 12, 10],
  },
  {
    id: 'open-office', name: 'Open Office', x: 20, y: 170, width: 260, height: 100,
    baseScore: 88,
    hourlyScores: [92, 90, 88, 86, 84, 80, 75, 68, 58, 45, 38, 32, 28, 25, 22, 18, 15],
  },
  {
    id: 'server-room', name: 'Server Room', x: 300, y: 170, width: 140, height: 50,
    baseScore: 60,
    hourlyScores: [65, 62, 60, 58, 55, 50, 45, 38, 30, 25, 20, 18, 15, 12, 10, 8, 5],
  },
  {
    id: 'parking', name: 'Parking Area', x: 300, y: 230, width: 140, height: 40,
    baseScore: 45,
    hourlyScores: [55, 50, 48, 45, 42, 38, 32, 25, 18, 12, 8, 5, 5, 5, 5, 5, 5],
  },
  {
    id: 'restrooms', name: 'Restrooms', x: 20, y: 280, width: 100, height: 50,
    baseScore: 65,
    hourlyScores: [72, 70, 68, 65, 62, 58, 52, 42, 35, 28, 22, 18, 15, 12, 10, 8, 5],
  },
  {
    id: 'stairwell', name: 'Stairwell', x: 130, y: 280, width: 60, height: 50,
    baseScore: 50,
    hourlyScores: [58, 55, 52, 50, 48, 42, 35, 28, 20, 15, 10, 8, 5, 5, 5, 5, 5],
  },
  {
    id: 'exec-office', name: 'Executive Wing', x: 200, y: 280, width: 240, height: 50,
    baseScore: 95,
    hourlyScores: [98, 96, 95, 94, 92, 90, 85, 78, 68, 55, 48, 42, 38, 35, 30, 28, 25],
  },
];

// Get score for a zone adjusted by density
export function getAdjustedScore(zone: ZoneData, hour: number, density: number): number {
  const hourIndex = Math.max(0, Math.min(16, hour - 8));
  const baseHourScore = zone.hourlyScores[hourIndex];
  // density 0-100: high density = safer (more witnesses), low = less safe
  const densityMultiplier = 0.5 + (density / 200); // range 0.5 to 1.0
  return Math.min(100, Math.max(0, Math.round(baseHourScore * densityMultiplier)));
}

export function getScoreColor(score: number): string {
  if (score >= 70) return '#22C55E'; // green
  if (score >= 45) return '#F59E0B'; // amber
  return '#EF4444'; // red
}

export function getScoreColorRGB(score: number): [number, number, number] {
  if (score >= 70) {
    const t = (score - 70) / 30;
    return [Math.round(34 + (1 - t) * 200), Math.round(197 + (1 - t) * 10), Math.round(94 - (1 - t) * 40)];
  }
  if (score >= 45) {
    const t = (score - 45) / 25;
    return [Math.round(245 - t * 10), Math.round(158 * t + 68 * (1 - t)), Math.round(11 + t * 30)];
  }
  const t = score / 45;
  return [239, Math.round(68 * t), Math.round(68 * t)];
}

// Simulated incident cards
export const initialIncidents: IncidentCard[] = [
  {
    id: '1',
    text: 'Poorly lit corridor near the parking garage entrance makes me feel unsafe after 7 PM.',
    category: 'Infrastructure',
    timestamp: '2 hours ago',
    upvotes: 2,
    isVerified: false,
    isEscalated: false,
  },
  {
    id: '2',
    text: 'Witnessed inappropriate comments being made during team meetings. Made me very uncomfortable.',
    category: 'Misconduct',
    timestamp: '5 hours ago',
    upvotes: 4,
    isVerified: true,
    isEscalated: true,
  },
  {
    id: '3',
    text: 'Emergency exit on 3rd floor is often blocked by storage boxes. Potential fire hazard.',
    category: 'Safety Hazard',
    timestamp: '1 day ago',
    upvotes: 1,
    isVerified: false,
    isEscalated: false,
  },
  {
    id: '4',
    text: 'Security cameras in the break room feel invasive. No clear policy posted about surveillance.',
    category: 'Privacy',
    timestamp: '1 day ago',
    upvotes: 0,
    isVerified: false,
    isEscalated: false,
  },
  {
    id: '5',
    text: 'The stairwell between floors 2-3 has a persistent chemical smell. Headaches reported by multiple colleagues.',
    category: 'Health',
    timestamp: '2 days ago',
    upvotes: 3,
    isVerified: true,
    isEscalated: true,
  },
  {
    id: '6',
    text: 'A senior manager has been making unwelcome advances. Several of us have noticed but are afraid to speak up.',
    category: 'Harassment',
    timestamp: '3 days ago',
    upvotes: 5,
    isVerified: true,
    isEscalated: true,
  },
  {
    id: '7',
    text: 'Late-night shifts feel unsafe with only one security guard for the entire building.',
    category: 'Security',
    timestamp: '3 days ago',
    upvotes: 2,
    isVerified: false,
    isEscalated: false,
  },
  {
    id: '8',
    text: 'No panic buttons or emergency call stations in the underground parking area.',
    category: 'Infrastructure',
    timestamp: '4 days ago',
    upvotes: 1,
    isVerified: false,
    isEscalated: false,
  },
];

// 30-day sentiment chart data
export const sentimentHistory = Array.from({ length: 30 }, (_, i) => {
  const day = 30 - i;
  const date = new Date();
  date.setDate(date.getDate() - day);
  const base = 60 + Math.sin(i / 4) * 15;
  return {
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: Math.round(base + (Math.random() - 0.5) * 10),
    reports: Math.round(3 + Math.random() * 8),
    resolved: Math.round(1 + Math.random() * 5),
  };
});

// Whisper report mock transcriptions
export const mockTranscriptions = [
  "I was working late last Thursday when a colleague made me feel very uncomfortable in the hallway near the server room.",
  "There's a group that frequently makes comments about appearance during lunch. It happens almost every day in the break room.",
  "The parking lot lights have been broken for two weeks. I've reported it but nothing has been done. I feel unsafe walking to my car.",
];

// Weather decoy data
export const weatherData = {
  city: 'Chennai',
  temp: 32,
  condition: 'Partly Cloudy',
  humidity: 72,
  wind: '14 km/h',
  forecast: [
    { day: 'Mon', high: 33, low: 26, icon: '⛅' },
    { day: 'Tue', high: 34, low: 27, icon: '☀️' },
    { day: 'Wed', high: 31, low: 25, icon: '🌧️' },
    { day: 'Thu', high: 32, low: 26, icon: '⛅' },
    { day: 'Fri', high: 35, low: 28, icon: '☀️' },
  ],
};
