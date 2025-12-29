export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

export interface Blessing {
  id: string;
  text: string;
  sender?: string;
  timestamp: number;
  // Visual properties
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  color: string;
  size: string; // Tailwind text class
}

export enum CountdownPhase {
  NORMAL = 'NORMAL',       // > 1 hour
  WARMUP = 'WARMUP',       // 1 hour - 10 mins
  EXCITED = 'EXCITED',     // 10 mins - 1 min
  FINAL = 'FINAL',         // < 1 min
  CELEBRATION = 'CELEBRATION' // 0
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  alpha: number;
}