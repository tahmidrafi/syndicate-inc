// Next, React
import { FC, useState, useEffect, useRef } from 'react';
import pkg from '../../../package.json';
import Decimal from 'break_infinity.js';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

// ============================================================================
// CONTEST SUBMISSION: Single-File Merge
// Replace this block with the contents of each file in order.
// ============================================================================

// ════════════════════════════════════════════════════════════════════════════
// MODULE 1: types.ts
// PASTE CONTENT BELOW (remove 'export' keywords)
// ════════════════════════════════════════════════════════════════════════════
// ═══ TYPES START ═══

export interface Milestone {
  threshold: number;           // Number of ventures needed to reach this milestone
  type: 'speed' | 'revenue';   // What this milestone boosts
  multiplier: Decimal;         // How much it multiplies (e.g., 2 = x2)
  target?: 'self' | number;    // Which venture to apply to: 'self' (default) or venture ID
}

export interface VentureDef {
  id: number;
  name: string;
  baseCost: Decimal;
  costMultiplier: number;       // Cost increase per unit owned (e.g., 1.07 = 7% increase)
  baseRevenue: Decimal;
  baseTime: number; // ms
  sprite: { x: number; y: number; w: number; h: number };
  mru: number; // Max Required Units
  milestones: Milestone[]; // Milestone definitions with effects
}

export interface StaffDef {
  id: number;
  ventureId: number;
  name: string;
  title: string;
  cost: Decimal;
  sprite: { x: number; y: number; w: number; h: number };
}

export interface UpgradeDef {
  id: number;
  ventureId: number | null; // null = global upgrade
  name: string;
  cost: Decimal;
  effect: { type: 'revenue' | 'speed' | 'heat'; multiplier: Decimal };
  flavor: string;
}

export interface GlobalMilestone {
  minOwned: number;            // Minimum owned required for EVERY venture
  type: 'speed' | 'revenue';   // What this milestone boosts
  multiplier: Decimal;         // How much it multiplies
}

// Runtime venture state (extends VentureDef)
export interface Venture extends VentureDef {
  owned: number;
  progress: number;
  timer: number;
}
// ═══ TYPES END ═══


// ════════════════════════════════════════════════════════════════════════════
// MODULE 2: constants.ts
// PASTE CONTENT BELOW (remove 'export' keywords)
// ════════════════════════════════════════════════════════════════════════════
// ═══ CONSTANTS START ═══

export const CONSTANTS = {
  THEME: {
    PRIMARY: '#FFD700',      // Bright Gold
    ACCENT: '#00FF88',       // Neon Green
    BG: '#1a1a2e',           // Deep purple-blue
    SURFACE: '#16213e',      // Rich navy
    CARD: '#0f3460',         // Vibrant card blue
    TEXT: '#ffffff',
    TEXT_MUTED: '#a0a0a0',
    DANGER: '#ff4757',       // Bright red
    SUCCESS: '#00FF88',      // Neon green
    WARNING: '#ffa502',      // Orange
    GLOW: 'rgba(255,215,0,0.4)',
  },
  MATH: {
    COST_BASE_MULTIPLIER: 1.15,
    TICK_RATE_MS: 50,
  },
  HEAT: {
    PER_PURCHASE: 0.001,           // +0.1% per unit purchased
    PASSIVE_PER_MINUTE: 0.0001,    // +0.01%/min per active venture type
    DECAY_RATE: 0.001,             // -0.1%/min natural decay when idle
    REDUCTION_COST_MULT: 60,       // Fee = revenue/s × 60 to reduce 10%
    CAUGHT_CHECK_INTERVAL_SEC: 60, // Check every 60 seconds
    CAUGHT_THRESHOLD: 0.7,         // 70% = danger zone
    CAUGHT_SENSITIVITY: 0.5,       // At 100% heat → 15% chance per check
    BRIBE_COST_MULT: 600,          // Bribe = revenue/s × 600
    FINE_COST_MULT: 300,           // Fine = revenue/s × 300
    BRIBE_HEAT_RESET: 0.5,         // After bribe, heat → 50%
  },
  TITLES: [
    { name: 'Street Rat', cashThreshold: new Decimal(0), jailMinutes: 10 },
    { name: 'Errand Boy', cashThreshold: new Decimal(1e3), jailMinutes: 15 },
    { name: 'Associate', cashThreshold: new Decimal(1e6), jailMinutes: 20 },
    { name: 'Made Man', cashThreshold: new Decimal(1e9), jailMinutes: 30 },
    { name: 'Capo', cashThreshold: new Decimal(1e12), jailMinutes: 60 },
    { name: 'Underboss', cashThreshold: new Decimal(1e15), jailMinutes: 120 },
    { name: 'Consigliere', cashThreshold: new Decimal(1e18), jailMinutes: 240 },
    { name: 'Don', cashThreshold: new Decimal(1e21), jailMinutes: 360 },
    { name: 'Godfather', cashThreshold: new Decimal(1e24), jailMinutes: 480 },
    { name: 'Phantom King', cashThreshold: new Decimal(1e27), jailMinutes: 720 },
    { name: 'Shadow Sovereign', cashThreshold: new Decimal(1e30), jailMinutes: 1080 },
    { name: 'The All-Father', cashThreshold: new Decimal(1e33), jailMinutes: 1440 },
  ],
  // BigNum suffixes for display
  SUFFIXES: ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'],
  // Avatar sprite coordinates (4x3 grid in /img/avatar-sprites.png)
  AVATARS: [
    { x: 15, y: 12, w: 123, h: 127 },
    { x: 152, y: 16, w: 121, h: 124 },
    { x: 287, y: 9, w: 130, h: 132 },
    { x: 425, y: 11, w: 121, h: 131 },
    { x: 8, y: 159, w: 131, h: 138 },
    { x: 153, y: 160, w: 126, h: 133 },
    { x: 289, y: 156, w: 128, h: 139 },
    { x: 425, y: 157, w: 121, h: 135 },
    { x: 11, y: 320, w: 125, h: 138 },
    { x: 153, y: 314, w: 121, h: 143 },
    { x: 287, y: 311, w: 126, h: 145 },
    { x: 425, y: 316, w: 118, h: 137 },
  ],
  // Rank icon coordinates (4x3 grid in /img/rank-sprites.png)
  PROSPERITY_ICONS: [
    { x: 11, y: 19, w: 118, h: 100 },
    { x: 150, y: 10, w: 123, h: 111 },
    { x: 287, y: 12, w: 130, h: 108 },
    { x: 429, y: 8, w: 125, h: 113 },
    { x: 11, y: 172, w: 124, h: 100 },
    { x: 157, y: 161, w: 114, h: 109 },
    { x: 287, y: 162, w: 126, h: 110 },
    { x: 432, y: 166, w: 117, h: 108 },
    { x: 13, y: 323, w: 116, h: 105 },
    { x: 149, y: 316, w: 127, h: 116 },
    { x: 289, y: 314, w: 126, h: 117 },
    { x: 431, y: 326, w: 118, h: 102 },
  ],
  // Navigation icon coordinates (1x3 row in /img/nav-sprites.png)
  NAV_ICONS: [
    { x: 16, y: 12, w: 187, h: 187 },   // Empire
    { x: 223, y: 11, w: 180, h: 185 },  // Staff
    { x: 432, y: 15, w: 189, h: 180 },  // Upgrades
  ],
  // UI control icon coordinates (2x3 grid in /img/ui-sprites.png) - 270x149 sheet
  UI_ICONS: [
    { x: 12, y: 8, w: 64, h: 50 },   // 0: Back Arrow
    { x: 99, y: 8, w: 61, h: 54 },   // 1: Close X
    { x: 188, y: 5, w: 66, h: 57 },  // 2: Lock
    { x: 6, y: 80, w: 73, h: 59 },   // 3: Save
    { x: 99, y: 78, w: 64, h: 60 },  // 4: Checkmark
    { x: 185, y: 78, w: 72, h: 62 }, // 5: Globe
  ],
  // Status icon coordinates (1x5 row in /img/status-sprites.png) - 450x104 sheet
  STATUS_ICONS: [
    { x: 13, y: 13, w: 71, h: 79 },  // 0: Heat/Fire
    { x: 101, y: 21, w: 72, h: 69 }, // 1: Warning
    { x: 188, y: 21, w: 73, h: 68 }, // 2: Siren/Danger
    { x: 277, y: 18, w: 75, h: 67 }, // 3: Jail/Chains
    { x: 364, y: 17, w: 76, h: 73 }, // 4: Staff Badge
  ],
  // Debug settings (set to false for production)
  DEBUG: {
    HEAT_PER_SECOND: 0.02,  // 2% heat increase per second for testing
    ENABLED: false,         // Toggle debug mode - DISABLED for production
  },
  INITIAL_STATE: {
    CASH: 5,              // Start with $5 - just enough to buy first venture
    HEAT: 0,
    PEAK_CASH: 5,
  }
};
// ═══ CONSTANTS END ═══


// ════════════════════════════════════════════════════════════════════════════
// MODULE 3: data/globalMilestones.ts
// PASTE CONTENT BELOW (remove 'export' keywords)
// ════════════════════════════════════════════════════════════════════════════
// ═══ GLOBAL MILESTONES START ═══

// Global Milestones: bonuses applied to ALL ventures when every venture meets threshold
export const GLOBAL_MILESTONES: GlobalMilestone[] = [
  { minOwned: 1, type: 'speed', multiplier: new Decimal(2) },
  { minOwned: 25, type: 'speed', multiplier: new Decimal(2) },
  { minOwned: 50, type: 'speed', multiplier: new Decimal(2) },
  { minOwned: 100, type: 'speed', multiplier: new Decimal(2) },
  { minOwned: 200, type: 'speed', multiplier: new Decimal(2) },
  { minOwned: 300, type: 'speed', multiplier: new Decimal(2) },
  { minOwned: 400, type: 'speed', multiplier: new Decimal(2) },
  { minOwned: 500, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 600, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 700, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 800, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 900, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1000, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1100, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1200, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1300, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1400, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1500, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1600, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1700, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1800, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 1900, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2000, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2100, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2200, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2300, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2400, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2500, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2600, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2700, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2800, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 2900, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3000, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3100, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3200, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3300, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3400, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3500, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3600, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3700, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3800, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 3900, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4000, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4100, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4200, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4300, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4400, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4500, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4600, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4700, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4800, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 4900, type: 'revenue', multiplier: new Decimal(2) },
  { minOwned: 5000, type: 'revenue', multiplier: new Decimal(2) },
];
// ═══ GLOBAL MILESTONES END ═══


// ════════════════════════════════════════════════════════════════════════════
// MODULE 4: data/ventures.ts
// PASTE CONTENT BELOW (remove 'export' keywords)
// ════════════════════════════════════════════════════════════════════════════
// ═══ VENTURES START ═══

// Helper to generate milestones with default pattern (3 speed, 1 revenue, repeat)
// Pattern: speed x2, speed x2, speed x2, revenue x2, speed x2, speed x2, speed x2, revenue x2
export const makeMilestones = (thresholds: number[]): Milestone[] =>
  thresholds.map((threshold, i) => ({
    threshold,
    type: ((i + 1) % 4 === 0 ? 'revenue' : 'speed') as 'speed' | 'revenue',
    multiplier: new Decimal(2)
  }));

// Sprite sheet: /img/business-sprites.png (4 cols x 3 rows)
export const VENTURE_DATA: VentureDef[] = [
  {
    id: 1, name: "Expired Food", baseCost: new Decimal(4), costMultiplier: 1.07, baseRevenue: new Decimal(1), baseTime: 600, sprite: { x: 9, y: 3, w: 127, h: 131 }, mru: 10_000, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 3250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 4250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 7250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 10000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
    ]
  },
  {
    id: 2, name: "Replica Goods", baseCost: new Decimal(60), costMultiplier: 1.15, baseRevenue: new Decimal(60), baseTime: 2400, sprite: { x: 158, y: 5, w: 123, h: 121 }, mru: 6000, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 75, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 125, target: 1, type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 150, target: 3, type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 175, target: 4, type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 225, target: 5, type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 250, target: 1, type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 275, target: 3, type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 325, target: 4, type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 350, target: 5, type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 375, target: 1, type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 425, target: 3, type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 450, target: 4, type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 475, target: 5, type: 'revenue', multiplier: new Decimal(4) },
      { threshold: 500, target: 6, type: 'revenue', multiplier: new Decimal(11) },
      { threshold: 525, target: 1, type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 550, target: 3, type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 575, target: 7, type: 'revenue', multiplier: new Decimal(11) },
      { threshold: 600, target: 4, type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 625, target: 5, type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 650, target: 8, type: 'revenue', multiplier: new Decimal(11) },
      { threshold: 675, target: 1, type: 'revenue', multiplier: new Decimal(6) },
      { threshold: 700, target: 3, type: 'revenue', multiplier: new Decimal(6) },
      { threshold: 725, target: 9, type: 'revenue', multiplier: new Decimal(11) },
      { threshold: 750, target: 4, type: 'revenue', multiplier: new Decimal(6) },
      { threshold: 775, target: 5, type: 'revenue', multiplier: new Decimal(6) },
      { threshold: 800, target: 10, type: 'revenue', multiplier: new Decimal(11) },
      { threshold: 825, target: 1, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 850, target: 3, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 875, target: 11, type: 'revenue', multiplier: new Decimal(11) },
      { threshold: 900, target: 4, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 925, target: 5, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 950, target: 12, type: 'revenue', multiplier: new Decimal(11) },
      { threshold: 975, target: 6, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(7777777) },
      { threshold: 1025, target: 7, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 1050, target: 8, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 1075, target: 9, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 1100, target: 10, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 1125, target: 11, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 1150, target: 12, type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 1175, target: 'self', type: 'revenue', multiplier: new Decimal(777) },
      { threshold: 1200, target: 1, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1250, target: 3, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1275, target: 4, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1300, target: 5, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1325, target: 6, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1350, target: 7, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1375, target: 8, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1400, target: 9, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1425, target: 10, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1450, target: 11, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1475, target: 12, type: 'revenue', multiplier: new Decimal(8) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(7777) },
      { threshold: 1525, target: 1, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1550, target: 3, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1575, target: 4, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1600, target: 5, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1650, target: 6, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1700, target: 7, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1750, target: 8, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1775, target: 9, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1800, target: 10, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1825, target: 11, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1850, target: 12, type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 1875, target: 'self', type: 'revenue', multiplier: new Decimal(777) },
      { threshold: 1900, target: 1, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 1925, target: 3, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 1950, target: 4, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 1975, target: 5, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 2000, target: 6, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 2025, target: 7, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 2050, target: 8, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 2075, target: 9, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 2100, target: 10, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 2125, target: 11, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 2150, target: 12, type: 'revenue', multiplier: new Decimal(10) },
      { threshold: 2175, target: 'self', type: 'revenue', multiplier: new Decimal(7777) },
      { threshold: 2200, target: 1, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2250, target: 3, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2300, target: 4, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2350, target: 5, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2400, target: 6, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2450, target: 7, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2500, target: 8, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2550, target: 9, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2600, target: 10, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2650, target: 11, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2700, target: 12, type: 'revenue', multiplier: new Decimal(15) },
      { threshold: 2750, target: 'self', type: 'revenue', multiplier: new Decimal(777) },
      { threshold: 2800, target: 1, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 2850, target: 3, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 2900, target: 4, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 2950, target: 5, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 3000, target: 6, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 3050, target: 7, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 3100, target: 8, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 3150, target: 9, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 3200, target: 10, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 3250, target: 11, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 3300, target: 12, type: 'revenue', multiplier: new Decimal(20) },
      { threshold: 3350, target: 'self', type: 'revenue', multiplier: new Decimal(777) },
      { threshold: 3400, target: 1, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 3450, target: 3, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 3500, target: 4, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 3600, target: 5, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 3700, target: 6, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 3800, target: 7, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 3900, target: 8, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 4000, target: 9, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 4100, target: 10, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 4200, target: 11, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 4300, target: 12, type: 'revenue', multiplier: new Decimal(25) },
      { threshold: 4400, target: 'self', type: 'revenue', multiplier: new Decimal(777) },
      { threshold: 4500, target: 1, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 4600, target: 3, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 4700, target: 4, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 4800, target: 5, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 4900, target: 6, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 5000, target: 7, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 5100, target: 8, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 5200, target: 9, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 5300, target: 10, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 5400, target: 11, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 5500, target: 12, type: 'revenue', multiplier: new Decimal(30) },
      { threshold: 5600, target: 'self', type: 'revenue', multiplier: new Decimal(50) },
      { threshold: 5700, target: 'self', type: 'revenue', multiplier: new Decimal(50) },
      { threshold: 5800, target: 'self', type: 'revenue', multiplier: new Decimal(50) },
      { threshold: 5900, target: 'self', type: 'revenue', multiplier: new Decimal(50) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(50) },
    ]
  },
  {
    id: 3, name: "The Green Room", baseCost: new Decimal(720), costMultiplier: 1.14, baseRevenue: new Decimal(540), baseTime: 6000, sprite: { x: 299, y: 3, w: 113, h: 127 }, mru: 5500, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 4100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
    ]
  },
  {
    id: 4, name: "Protection Racket", baseCost: new Decimal(8_640), costMultiplier: 1.13, baseRevenue: new Decimal(4_320), baseTime: 12_000, sprite: { x: 432, y: 8, w: 123, h: 105 }, mru: 5_750, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 4100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
    ]
  },
  {
    id: 5, name: "The Snowline", baseCost: new Decimal(103_680), costMultiplier: 1.12, baseRevenue: new Decimal(51_540), baseTime: 24_000, sprite: { x: 0, y: 160, w: 148, h: 104 }, mru: 6_250, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
    ]
  },
  {
    id: 6, name: "Hardware Export", baseCost: new Decimal(1_244_160), costMultiplier: 1.11, baseRevenue: new Decimal(622_080), baseTime: 96_000, sprite: { x: 158, y: 146, w: 131, h: 123 }, mru: 6_000, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2100, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2300, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2700, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3250, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 3750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 4250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
    ]
  },
  {
    id: 7, name: "The Neon Den", baseCost: new Decimal(14_929_920), costMultiplier: 1.1, baseRevenue: new Decimal(7_464_960), baseTime: 288_000, sprite: { x: 300, y: 154, w: 126, h: 115 }, mru: 7_000, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2200, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2400, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2600, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2800, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 2900, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 3750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 4250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7000, target: 'self', type: 'revenue', multiplier: new Decimal(7) },
    ]
  },
  {
    id: 8, name: "The Wash & Fold", baseCost: new Decimal(179_159_040), costMultiplier: 1.09, baseRevenue: new Decimal(89_579_520), baseTime: 864_000, sprite: { x: 444, y: 151, w: 113, h: 119 }, mru: 7_750, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7000, target: 'self', type: 'revenue', multiplier: new Decimal(9) },
      { threshold: 7250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
    ]
  },
  {
    id: 9, name: "Pyramid Scheme", baseCost: new Decimal(2_149_908_480), costMultiplier: 1.08, baseRevenue: new Decimal(1_074_954_240), baseTime: 2_592_000, sprite: { x: 3, y: 288, w: 143, h: 126 }, mru: 8_500, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 7250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 8250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
    ]
  },
  {
    id: 10, name: "Crypto Rug", baseCost: new Decimal(25_798_901_760), costMultiplier: 1.07, baseRevenue: new Decimal(12_899_450_880), baseTime: 7_776_000, sprite: { x: 160, y: 289, w: 122, h: 116 }, mru: 9_750, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7000, target: 'self', type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 7250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9000, target: 'self', type: 'revenue', multiplier: new Decimal(7) },
      { threshold: 9250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 9750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
    ]
  },
  {
    id: 11, name: "City Hall Lobby", baseCost: new Decimal(309_586_821_120), costMultiplier: 1.06, baseRevenue: new Decimal(154_793_410_560), baseTime: 23_328_000, sprite: { x: 300, y: 290, w: 124, h: 126 }, mru: 8_500, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 7250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 7750, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 8500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
    ]
  },
  {
    id: 12, name: "Shadow Government", baseCost: new Decimal(3_715_041_853_440), costMultiplier: 1.05, baseRevenue: new Decimal(1_857_520_926_720), baseTime: 69_984_000, sprite: { x: 429, y: 286, w: 127, h: 105 }, mru: 6_500, milestones: [
      { threshold: 25, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 50, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 100, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 200, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 300, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 400, target: 'self', type: 'speed', multiplier: new Decimal(2) },
      { threshold: 500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 1100, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1200, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1300, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1400, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1600, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1700, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1800, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 1900, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2000, target: 'self', type: 'revenue', multiplier: new Decimal(5) },
      { threshold: 2250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 2750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 3750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 4750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5000, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5250, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5500, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 5750, target: 'self', type: 'revenue', multiplier: new Decimal(2) },
      { threshold: 6000, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6250, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
      { threshold: 6500, target: 'self', type: 'revenue', multiplier: new Decimal(3) },
    ]
  },
];
// ═══ VENTURES END ═══


// ════════════════════════════════════════════════════════════════════════════
// MODULE 5: data/staff.ts
// PASTE CONTENT BELOW (remove 'export' keywords)
// ════════════════════════════════════════════════════════════════════════════
// ═══ STAFF START ═══

export const STAFF_DATA: StaffDef[] = [
  { id: 1, ventureId: 1, name: 'Mickey "One-Eye" Russo', title: 'Street Thug', cost: new Decimal(1000), sprite: { x: 9, y: 7, w: 142, h: 135 } },
  { id: 2, ventureId: 2, name: 'Fingers Malone', title: 'Hustler', cost: new Decimal(15_000), sprite: { x: 164, y: 7, w: 144, h: 134 } },
  { id: 3, ventureId: 3, name: 'Smokey Davis', title: 'Pusher', cost: new Decimal(100_000), sprite: { x: 320, y: 6, w: 144, h: 134 } },
  { id: 4, ventureId: 4, name: 'Jackie "The Shark" Lao', title: 'Bookie', cost: new Decimal(500_000), sprite: { x: 477, y: 4, w: 147, h: 133 } },
  { id: 5, ventureId: 5, name: 'Slick Eddie Valentine', title: 'Runner', cost: new Decimal(1_200_000), sprite: { x: 5, y: 151, w: 150, h: 138 } },
  { id: 6, ventureId: 6, name: 'Nina Volkov', title: 'Smuggler', cost: new Decimal(10_000_000), sprite: { x: 161, y: 153, w: 150, h: 137 } },
  { id: 7, ventureId: 7, name: 'Frankie "Dice" Moretti', title: 'Pit Boss', cost: new Decimal(100_000_000), sprite: { x: 320, y: 151, w: 148, h: 139 } },
  { id: 8, ventureId: 8, name: 'Victor "The Collector" Crane', title: 'Cleaner', cost: new Decimal(500_000_000), sprite: { x: 476, y: 152, w: 149, h: 135 } },
  { id: 9, ventureId: 9, name: 'Dr. Bernard Phillips', title: 'Recruiter', cost: new Decimal(10_000_000_000), sprite: { x: 5, y: 298, w: 151, h: 136 } },
  { id: 10, ventureId: 10, name: 'Alexandra Sterling-Moore', title: 'Analyst', cost: new Decimal(100_000_000_000), sprite: { x: 162, y: 293, w: 148, h: 137 } },
  { id: 11, ventureId: 11, name: 'William Crawford III', title: 'Lobbyist', cost: new Decimal(500_000_000_000), sprite: { x: 316, y: 291, w: 149, h: 137 } },
  { id: 12, ventureId: 12, name: 'Maximilian von Richter', title: 'Puppeteer', cost: new Decimal(10_000_000_000_000), sprite: { x: 470, y: 290, w: 154, h: 140 } },
];
// ═══ STAFF END ═══


// ════════════════════════════════════════════════════════════════════════════
// MODULE 6: data/upgrades.ts
// PASTE CONTENT BELOW (remove 'export' keywords)
// ════════════════════════════════════════════════════════════════════════════
// ═══ UPGRADES START ═══

// Sequence order for unlocking (index = unlock order)
export const UPGRADE_SEQUENCE = [
  // Tier 1
  1, 2, 3, 4, 37, 5, 6, 7, 8, 38, 9, 10, 11, 12, 39,
  // Tier 2  
  13, 14, 15, 16, 40, 17, 18, 19, 20, 41, 21, 22, 23, 24, 42,
  // Tier 3
  25, 26, 27, 28, 43, 29, 30, 31, 32, 44, 33, 34, 35, 36, 45,
  // Final globals
  46, 47, 48
];

export const UPGRADE_DATA: UpgradeDef[] = [

  { id: 1, ventureId: 1, name: 'New Expiration Labels', cost: new Decimal(250_000), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Sticky and misleading.' },
  { id: 2, ventureId: 2, name: 'Better Glue', cost: new Decimal(500_000), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'It holds... mostly.' },
  { id: 3, ventureId: 3, name: 'UV Lights', cost: new Decimal(1e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Grow faster.' },
  { id: 4, ventureId: 4, name: 'Baseball Bats', cost: new Decimal(5e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Wooden persuasion.' },
  { id: 5, ventureId: 5, name: 'Cutting Agents', cost: new Decimal(10e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Stretch the product.' },
  { id: 6, ventureId: 6, name: 'Shipping Containers', cost: new Decimal(25e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Lost at sea.' },
  { id: 7, ventureId: 7, name: 'Weighted Dice', cost: new Decimal(500e6), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Luck favors the house.' },
  { id: 8, ventureId: 8, name: 'Extra Spin Cycle', cost: new Decimal(10e9), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Squeaky clean cash.' },
  { id: 9, ventureId: 9, name: 'Velvet Rope Access', cost: new Decimal(50e9), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Exclusive clientele.' },
  { id: 10, ventureId: 10, name: 'Discord Shills', cost: new Decimal(250e9), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'To the moon! 🚀' },
  { id: 11, ventureId: 11, name: 'Campaign Donations', cost: new Decimal(1e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Democracy in action.' },
  { id: 12, ventureId: 12, name: 'Puppet Politicians', cost: new Decimal(20e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Dancing on strings.' },
  { id: 13, ventureId: null, name: 'Burner Phones', cost: new Decimal(50e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Untraceable comms.' },

  { id: 14, ventureId: 1, name: 'School Lunch Contract', cost: new Decimal(100e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: "They won't notice." },
  { id: 15, ventureId: 2, name: 'Fake Certificates', cost: new Decimal(500e12), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Genuine Italian leather.' },
  { id: 16, ventureId: 3, name: 'Hydroponics System', cost: new Decimal(1e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Water cooled.' },
  { id: 17, ventureId: 4, name: 'Local Police Bribe', cost: new Decimal(2e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Look the other way.' },
  { id: 18, ventureId: 5, name: 'Fast Boats', cost: new Decimal(5e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Import logistics.' },
  { id: 19, ventureId: 6, name: 'Customs Override', cost: new Decimal(7e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Green lane.' },
  { id: 20, ventureId: 7, name: 'Card Counting AI', cost: new Decimal(10e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Beat the players.' },
  { id: 21, ventureId: 8, name: 'Shell Company Network', cost: new Decimal(20e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Layers of legitimacy.' },
  { id: 22, ventureId: 9, name: 'NDAs & Lawyers', cost: new Decimal(50e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Quick settlements.' },
  { id: 23, ventureId: 10, name: 'Influencer Pump', cost: new Decimal(100e15), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Viral marketing.' },
  { id: 24, ventureId: 11, name: 'Zoning Favors', cost: new Decimal(2e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Fast permits.' },
  { id: 25, ventureId: 12, name: 'Media Monopoly', cost: new Decimal(5e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Control the cycle.' },
  { id: 26, ventureId: null, name: 'Getaway Van', cost: new Decimal(7e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Quick exits.' },

  { id: 27, ventureId: 1, name: 'Dumpster Diving Team', cost: new Decimal(10e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Fresh from the bin.' },
  { id: 28, ventureId: 2, name: 'Canal Street Stall', cost: new Decimal(20e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Prime location.' },
  { id: 29, ventureId: 3, name: 'Discreet Packaging', cost: new Decimal(32e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Pizza delivery style.' },
  { id: 30, ventureId: 4, name: 'Insurance Policy', cost: new Decimal(50e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Faster collections.' },
  { id: 31, ventureId: 5, name: 'Private Airstrip', cost: new Decimal(75e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Flying high.' },
  { id: 32, ventureId: 6, name: 'Conflict Zone Demand', cost: new Decimal(100e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Selling to both sides.' },
  { id: 33, ventureId: 7, name: 'VIP Whale Program', cost: new Decimal(200e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Champagne and regret.' },
  { id: 34, ventureId: 8, name: 'Offshore Accounts', cost: new Decimal(500e18), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Instant transfers.' },
  { id: 35, ventureId: 9, name: 'Celebrity Blackmail', cost: new Decimal(1e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Everyone has secrets.' },
  { id: 36, ventureId: 10, name: 'Exit Liquidity', cost: new Decimal(25e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Thanks for playing.' },
  { id: 37, ventureId: 11, name: 'No-Bid Contracts', cost: new Decimal(50e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Public-private partnership.' },
  { id: 38, ventureId: 12, name: 'World Bank Access', cost: new Decimal(100e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'The final lever.' },
  { id: 39, ventureId: null, name: 'Crooked Accountant', cost: new Decimal(200e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Creative numbers.' },

  { id: 40, ventureId: 1, name: 'Safe House Network', cost: new Decimal(300e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Hideouts everywhere.' },
  { id: 41, ventureId: 2, name: 'Police Scanner', cost: new Decimal(400e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Stay one step ahead.' },
  { id: 42, ventureId: 3, name: 'Senator on Payroll', cost: new Decimal(500e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Expedited approvals.' },
  { id: 43, ventureId: 4, name: 'International Syndicate', cost: new Decimal(600e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Global reach.' },
  { id: 44, ventureId: 5, name: 'Private Army', cost: new Decimal(700e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Muscle for hire.' },
  { id: 45, ventureId: 6, name: 'Intelligence Agency Mole', cost: new Decimal(800e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Eyes everywhere.' },
  { id: 46, ventureId: 7, name: 'Swiss Vault', cost: new Decimal(900e21), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Untouchable reserves.' },
  { id: 47, ventureId: 8, name: 'New Identity', cost: new Decimal(10e24), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Disappearing act.' },
  { id: 48, ventureId: 9, name: 'Puppet Master', cost: new Decimal(1e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Pull all strings.' },
  { id: 49, ventureId: 10, name: 'Deepfake Videos', cost: new Decimal(5e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Seeing is no longer believing.' },
  { id: 50, ventureId: 11, name: 'Supreme Court Justice', cost: new Decimal(25e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Justice for sale.' },
  { id: 51, ventureId: 12, name: 'Central Bank Insider', cost: new Decimal(100e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Print money legally.' },
  { id: 52, ventureId: null, name: 'Satellite Network', cost: new Decimal(250e27), effect: { type: 'revenue', multiplier: new Decimal(3) }, flavor: 'Global surveillance.' },

  { id: 53, ventureId: 1, name: 'Bioweapon Strain', cost: new Decimal(500e27), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Engineered to expire you.' },
  { id: 54, ventureId: 2, name: 'Counterfeit Currency', cost: new Decimal(1e30), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'The real fake money.' },
  { id: 55, ventureId: 3, name: 'Cartel Alliance', cost: new Decimal(5e30), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Plata o plomo.' },
  { id: 56, ventureId: 4, name: 'Private Prison Contract', cost: new Decimal(25e30), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Crime pays both ways.' },
  { id: 57, ventureId: 5, name: 'Submarine Fleet', cost: new Decimal(50e30), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Undetectable imports.' },
  { id: 58, ventureId: 6, name: 'Nuclear Profiteering', cost: new Decimal(1e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Selling the unthinkable.' },
  { id: 59, ventureId: 7, name: 'Rigged Lottery', cost: new Decimal(5e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'The only sure bet.' },
  { id: 60, ventureId: 8, name: 'Federal Reserve Tap', cost: new Decimal(25e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Infinite clean money.' },
  { id: 61, ventureId: 9, name: 'Billionaire Auction', cost: new Decimal(50e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Everything has a price.' },
  { id: 62, ventureId: 10, name: 'Quantum Heist AI', cost: new Decimal(100e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Unhackable hacker.' },
  { id: 63, ventureId: 11, name: 'Constitutional Amendment', cost: new Decimal(250e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Rewrite the rules.' },
  { id: 64, ventureId: 12, name: 'Global Currency Control', cost: new Decimal(500e42), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Own the money itself.' },
  { id: 65, ventureId: null, name: 'Orbital Station', cost: new Decimal(1e45), effect: { type: 'revenue', multiplier: new Decimal(4) }, flavor: 'Above all laws.' },

  { id: 66, ventureId: 1, name: 'Plague Inc. License', cost: new Decimal(5e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Patient zero is profit.' },
  { id: 67, ventureId: 2, name: 'Art Forgery Syndicate', cost: new Decimal(10e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Masterpieces on demand.' },
  { id: 68, ventureId: 3, name: 'Planetary Grow Op', cost: new Decimal(25e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Space weed is legal.' },
  { id: 69, ventureId: 4, name: 'Mercenary Nation', cost: new Decimal(100e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Borders are suggestions.' },
  { id: 70, ventureId: 5, name: 'Interstellar Trade', cost: new Decimal(250e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Smuggling across galaxies.' },
  { id: 71, ventureId: 6, name: 'Asteroid Mining Rights', cost: new Decimal(500e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Infinite raw materials.' },
  { id: 72, ventureId: 7, name: 'Reality TV Empire', cost: new Decimal(750e45), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Everyone watches the house win.' },
  { id: 73, ventureId: 8, name: 'Time Zone Arbitrage', cost: new Decimal(1e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Clean yesterday, dirty tomorrow.' },
  { id: 74, ventureId: 9, name: 'Clone Army MLM', cost: new Decimal(5e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Your downline is literally you.' },
  { id: 75, ventureId: 10, name: 'Neural Net Manipulation', cost: new Decimal(15e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Hack the human brain.' },
  { id: 76, ventureId: 11, name: 'One World Government', cost: new Decimal(50e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Democracy was expensive.' },
  { id: 77, ventureId: 12, name: 'Galactic Empire', cost: new Decimal(100e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Rule everything, everywhere.' },
  { id: 78, ventureId: null, name: 'Dyson Sphere', cost: new Decimal(250e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Harness a star.' },

  { id: 79, ventureId: null, name: 'Multiverse Portal', cost: new Decimal(500e48), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Steal from yourself.' },
  { id: 80, ventureId: null, name: 'Time Machine', cost: new Decimal(1e51), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Already did this yesterday.' },
  { id: 81, ventureId: null, name: 'Reality Engine', cost: new Decimal(1e54), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'Write your own physics.' },
  { id: 82, ventureId: null, name: 'Omniscience', cost: new Decimal(1e60), effect: { type: 'revenue', multiplier: new Decimal(7) }, flavor: 'You already won.' },
]


// ════════════════════════════════════════════════════════════════════════════
// MODULE 7: helpers.ts
// PASTE CONTENT BELOW (remove 'export' keywords)
// ════════════════════════════════════════════════════════════════════════════
// ═══ HELPERS START ═══

// Helper to ensure we have a Decimal (HMR can lose prototypes)
export const ensureDecimal = (val: Decimal | number): Decimal =>
  val instanceof Decimal ? val : new Decimal(val);

// Format money with suffixes (K, M, B, T, etc.)
export const formatMoney = (amount: number | Decimal): string => {
  const dec = ensureDecimal(amount);

  // For small values, use simple formatting
  if (dec.lt(1000)) return `$${dec.toFixed(0)}`;

  // Use log10 to find the tier (break_infinity.js log10 returns number)
  const log = dec.log10();
  const tier = Math.floor(log / 3);

  // If within suffix range, use suffix format
  if (tier < CONSTANTS.SUFFIXES.length) {
    const scaled = dec.div(new Decimal(1000).pow(tier)).toNumber();
    return `$${scaled.toFixed(2)}${CONSTANTS.SUFFIXES[tier]}`;
  }

  // Beyond Dc: use scientific notation with exponent as multiple of 3
  // Format: A ₓ ₁₀^B where B is multiple of 3
  const exponent = tier * 3; // Already a multiple of 3
  const scaled = dec.div(new Decimal(10).pow(exponent)).toNumber();
  return `$${scaled.toFixed(2)} ₓ₁₀${exponent}`;
};

// Get current title based on peak cash
export const getCurrentTitle = (peakCash: Decimal | number) => {
  // Defensive: ensure we have a Decimal (HMR can lose prototypes)
  const peakDecimal = ensureDecimal(peakCash);
  let title = CONSTANTS.TITLES[0];
  for (const t of CONSTANTS.TITLES) {
    if (peakDecimal.gte(t.cashThreshold)) title = t;
    else break;
  }
  return title;
};

export const calculateCost = (baseCost: Decimal | number, owned: number, costMultiplier: number): Decimal => {
  return ensureDecimal(baseCost).mul(new Decimal(costMultiplier).pow(owned));
};

// Calculate cumulative cost for buying N units starting at current owned
export const calculateBulkCost = (baseCost: Decimal | number, currentOwned: number, count: number, costMultiplier: number): Decimal => {
  let total = new Decimal(0);
  for (let i = 0; i < count; i++) {
    total = total.add(calculateCost(baseCost, currentOwned + i, costMultiplier));
  }
  return total;
};

// Get milestone info for a venture
export const getMilestoneInfo = (owned: number, milestones: Milestone[]) => {
  let milestonesReached = 0;
  let nextMilestone = milestones[0]?.threshold || Infinity;

  for (let i = 0; i < milestones.length; i++) {
    if (owned >= milestones[i].threshold) {
      milestonesReached = i + 1;
      nextMilestone = milestones[i + 1]?.threshold || Infinity;
    } else {
      nextMilestone = milestones[i].threshold;
      break;
    }
  }

  return { milestonesReached, nextMilestone };
};

// Calculate self-revenue multiplier for a venture at a given owned count
// Only counts milestones that target 'self' and are 'revenue' type
export const getSelfRevenueMultiplier = (owned: number, milestones: Milestone[]): Decimal => {
  let multiplier = new Decimal(1);
  for (const m of milestones) {
    const target = m.target ?? 'self';
    if (target === 'self' && m.type === 'revenue' && owned >= m.threshold) {
      multiplier = multiplier.mul(m.multiplier);
    }
  }
  return multiplier;
};

// Calculate effective time and revenue based on milestones from ALL ventures
// Supports cross-venture targeting: milestones can boost other ventures
// Also includes global milestones (bonuses when ALL ventures meet threshold)
export const getEffectiveStats = (
  targetVentureId: number,
  baseRevenue: Decimal | number,
  baseTime: number,
  owned: number,
  allVentures: { id: number; owned: number; milestones: Milestone[] }[]
) => {
  let speedMultiplier = new Decimal(1);
  let revenueMultiplier = new Decimal(1);

  // 1. Scan ALL ventures' milestones for bonuses targeting this venture
  for (const sourceVenture of allVentures) {
    const { milestonesReached } = getMilestoneInfo(sourceVenture.owned, sourceVenture.milestones);

    for (let i = 0; i < milestonesReached; i++) {
      const milestone = sourceVenture.milestones[i];
      const target = milestone.target ?? 'self'; // Default to 'self' if not specified

      // Check if this milestone targets our venture
      const appliesToUs = (target === 'self' && sourceVenture.id === targetVentureId) ||
        (typeof target === 'number' && target === targetVentureId);

      if (appliesToUs) {
        if (milestone.type === 'revenue') {
          revenueMultiplier = revenueMultiplier.mul(milestone.multiplier);
        } else {
          speedMultiplier = speedMultiplier.mul(milestone.multiplier);
        }
      }
    }
  }

  // 2. Apply GLOBAL milestones (when ALL ventures meet threshold)
  const minOwnedAcrossAll = Math.min(...allVentures.map(v => v.owned));
  for (const gm of GLOBAL_MILESTONES) {
    if (minOwnedAcrossAll >= gm.minOwned) {
      if (gm.type === 'revenue') {
        revenueMultiplier = revenueMultiplier.mul(gm.multiplier);
      } else {
        speedMultiplier = speedMultiplier.mul(gm.multiplier);
      }
    }
  }

  // Speed stays as number for time division, revenue is full Decimal
  const effectiveTime = baseTime / speedMultiplier.toNumber();
  const effectiveRevenue = ensureDecimal(baseRevenue).mul(Math.max(1, owned)).mul(revenueMultiplier);

  return { effectiveTime, effectiveRevenue, speedMultiplier, revenueMultiplier };
};

// Buy modifier types
export type BuyModifier = 'x1' | 'x10' | 'x50' | 'xMax' | 'xNext';

// Get upgrade multipliers for a specific venture (returns Decimals)
export const getUpgradeMultipliers = (ventureId: number, upgrades: boolean[]) => {
  let revenueMult = new Decimal(1);
  let speedMult = new Decimal(1);

  // Venture-specific upgrades
  UPGRADE_DATA.filter(u => u.ventureId === ventureId && upgrades[u.id - 1])
    .forEach(u => {
      if (u.effect.type === 'revenue') revenueMult = revenueMult.mul(u.effect.multiplier);
      if (u.effect.type === 'speed') speedMult = speedMult.mul(u.effect.multiplier);
    });

  // Global upgrades (ventureId === null)
  UPGRADE_DATA.filter(u => u.ventureId === null && upgrades[u.id - 1])
    .forEach(u => {
      if (u.effect.type === 'revenue') revenueMult = revenueMult.mul(u.effect.multiplier);
      if (u.effect.type === 'speed') speedMult = speedMult.mul(u.effect.multiplier);
    });

  return { revenueMult, speedMult };
};

// Get heat multiplier from upgrades (New Identity upgrade)
export const getHeatMultiplier = (upgrades: boolean[]): Decimal => {
  const hasNewIdentity = upgrades[46]; // Upgrade id=47 (0-indexed = 46)
  return hasNewIdentity ? new Decimal(0.5) : new Decimal(1);
};
// ═══ HELPERS END ═══


// ════════════════════════════════════════════════════════════════════════════
// MODULE 8: audioManager.ts
// PASTE CONTENT BELOW (remove 'export' keywords)
// ════════════════════════════════════════════════════════════════════════════
// ═══ AUDIO MANAGER START ═══
// Singleton audio manager for BGM and SFX

type BGMTrack = 'main' | 'danger' | 'jail';
type SFXCategory = 'ui' | 'money' | 'progress' | 'heat';

interface AudioSettings {
  bgmMuted: boolean;
  sfxMuted: boolean;
  masterVolume: number;
  bgmVolume: number;
  sfxVolume: number;
}

const DEFAULT_SETTINGS: AudioSettings = {
  bgmMuted: false,
  sfxMuted: false,
  masterVolume: 0.8,
  bgmVolume: 0.5,
  sfxVolume: 0.7,
};

class AudioManager {
  private static instance: AudioManager | null = null;

  private bgmElements: Map<BGMTrack, HTMLAudioElement> = new Map();
  private sfxCache: Map<string, HTMLAudioElement> = new Map();
  private currentBGM: BGMTrack | null = null;
  private settings: AudioSettings = { ...DEFAULT_SETTINGS };
  private initialized = false;

  // BGM paths
  private readonly BGM_PATHS: Record<BGMTrack, string> = {
    main: '/audio/bgm/main.mp3',
    danger: '/audio/bgm/danger.mp3',
    jail: '/audio/bgm/jail.mp3',
  };

  // SFX paths - relative to /audio/sfx/
  private readonly SFX_PATHS: Record<string, string> = {
    // UI
    'ui/click': '/audio/sfx/ui/click.wav',
    'ui/error': '/audio/sfx/ui/error.flac',
    'ui/decline': '/audio/sfx/ui/decline.wav',
    // Money
    'money/buy': '/audio/sfx/money/buy.wav',
    'money/collect': '/audio/sfx/money/collect.wav',
    'money/small': '/audio/sfx/money/small.wav',
    'money/medium': '/audio/sfx/money/medium.wav',
    'money/large': '/audio/sfx/money/large.wav',
    // Progress
    'progress/milestone': '/audio/sfx/progress/milestone.wav',
    'progress/upgrade': '/audio/sfx/progress/upgrade.wav',
    'progress/staff': '/audio/sfx/progress/staff.wav',
    'progress/unlock': '/audio/sfx/progress/unlock.wav',
    'progress/levelup': '/audio/sfx/progress/levelup.wav',
    // Heat
    'heat/rise': '/audio/sfx/heat/rise.wav',
    'heat/max': '/audio/sfx/heat/max.wav',
    'heat/bribe': '/audio/sfx/heat/bribe.wav',
    'heat/paid': '/audio/sfx/heat/paid.wav',
    'heat/jail': '/audio/sfx/heat/jail.wav',
    'heat/release': '/audio/sfx/heat/release.wav',
  };

  private constructor() {
    this.loadSettings();
  }

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  // Initialize and preload audio (call after user interaction)
  async init(): Promise<void> {
    if (this.initialized) return;

    // Create BGM elements
    for (const [track, path] of Object.entries(this.BGM_PATHS)) {
      const audio = new Audio(path);
      audio.loop = true;
      audio.volume = this.getEffectiveBGMVolume();
      audio.preload = 'auto';
      this.bgmElements.set(track as BGMTrack, audio);
    }

    // Preload critical SFX
    const criticalSFX = ['ui/click', 'money/buy', 'money/collect', 'ui/error'];
    for (const sfxId of criticalSFX) {
      await this.preloadSFX(sfxId);
    }

    this.initialized = true;
  }

  private async preloadSFX(sfxId: string): Promise<void> {
    if (this.sfxCache.has(sfxId)) return;

    const path = this.SFX_PATHS[sfxId];
    if (!path) return;

    const audio = new Audio(path);
    audio.preload = 'auto';
    audio.volume = this.getEffectiveSFXVolume();
    this.sfxCache.set(sfxId, audio);
  }

  // Play BGM with crossfade
  playBGM(track: BGMTrack): void {
    if (this.currentBGM === track) return;

    // Fade out current
    if (this.currentBGM) {
      const current = this.bgmElements.get(this.currentBGM);
      if (current) {
        this.fadeOut(current, 500);
      }
    }

    // Fade in new
    const next = this.bgmElements.get(track);
    if (next) {
      next.currentTime = 0;
      next.volume = 0;
      next.play().catch(() => {/* Ignore autoplay errors */ });
      this.fadeIn(next, 500, this.getEffectiveBGMVolume());
    }

    this.currentBGM = track;
  }

  // Play victory fanfare (one-shot, doesn't interrupt BGM)
  playVictory(): void {
    if (this.settings.sfxMuted) return;
    const audio = new Audio('/audio/bgm/success.mp3');
    audio.volume = this.getEffectiveSFXVolume();
    audio.play().catch(() => { });
  }

  // Play SFX
  playSFX(sfxId: string): void {
    if (this.settings.sfxMuted) return;

    const path = this.SFX_PATHS[sfxId];
    if (!path) {
      console.warn(`Unknown SFX: ${sfxId}`);
      return;
    }

    // Use cached version or create new
    let audio = this.sfxCache.get(sfxId);
    if (audio) {
      // Clone for overlapping sounds
      audio = audio.cloneNode() as HTMLAudioElement;
    } else {
      audio = new Audio(path);
    }

    audio.volume = this.getEffectiveSFXVolume();
    audio.play().catch(() => { });
  }

  // Volume helpers
  private getEffectiveBGMVolume(): number {
    return this.settings.bgmMuted ? 0 : this.settings.bgmVolume * this.settings.masterVolume;
  }

  private getEffectiveSFXVolume(): number {
    return this.settings.sfxMuted ? 0 : this.settings.sfxVolume * this.settings.masterVolume;
  }

  // Fade helpers
  private fadeOut(audio: HTMLAudioElement, durationMs: number): void {
    const steps = 20;
    const stepTime = durationMs / steps;
    const volumeStep = audio.volume / steps;

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      audio.volume = Math.max(0, audio.volume - volumeStep);
      if (currentStep >= steps) {
        clearInterval(interval);
        audio.pause();
        audio.currentTime = 0;
      }
    }, stepTime);
  }

  private fadeIn(audio: HTMLAudioElement, durationMs: number, targetVolume: number): void {
    const steps = 20;
    const stepTime = durationMs / steps;
    const volumeStep = targetVolume / steps;

    audio.volume = 0;
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      audio.volume = Math.min(targetVolume, audio.volume + volumeStep);
      if (currentStep >= steps) {
        clearInterval(interval);
      }
    }, stepTime);
  }

  // Controls
  toggleBGMMute(): boolean {
    this.settings.bgmMuted = !this.settings.bgmMuted;
    this.applyVolumes();
    this.saveSettings();
    return this.settings.bgmMuted;
  }

  toggleSFXMute(): boolean {
    this.settings.sfxMuted = !this.settings.sfxMuted;
    this.saveSettings();
    return this.settings.sfxMuted;
  }

  setBGMMuted(muted: boolean): void {
    this.settings.bgmMuted = muted;
    this.applyVolumes();
    this.saveSettings();
  }

  setSFXMuted(muted: boolean): void {
    this.settings.sfxMuted = muted;
    this.saveSettings();
  }

  isBGMMuted(): boolean {
    return this.settings.bgmMuted;
  }

  isSFXMuted(): boolean {
    return this.settings.sfxMuted;
  }

  setMasterVolume(level: number): void {
    this.settings.masterVolume = Math.max(0, Math.min(1, level));
    this.applyVolumes();
    this.saveSettings();
  }

  getMasterVolume(): number {
    return this.settings.masterVolume;
  }

  setBGMVolume(level: number): void {
    this.settings.bgmVolume = Math.max(0, Math.min(1, level));
    this.applyVolumes();
    this.saveSettings();
  }

  setSFXVolume(level: number): void {
    this.settings.sfxVolume = Math.max(0, Math.min(1, level));
    this.saveSettings();
  }

  private applyVolumes(): void {
    const bgmVol = this.getEffectiveBGMVolume();
    for (const audio of this.bgmElements.values()) {
      audio.volume = bgmVol;
    }
  }

  // Persistence
  private loadSettings(): void {
    try {
      const saved = localStorage.getItem('syndicate_audio');
      if (saved) {
        this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      this.settings = { ...DEFAULT_SETTINGS };
    }
  }

  private saveSettings(): void {
    try {
      localStorage.setItem('syndicate_audio', JSON.stringify(this.settings));
    } catch {
      // Ignore storage errors
    }
  }

  // Stop all audio
  stopAll(): void {
    for (const audio of this.bgmElements.values()) {
      audio.pause();
      audio.currentTime = 0;
    }
    this.currentBGM = null;
  }
}

// Export singleton getter
export const getAudioManager = () => AudioManager.getInstance();

// Convenience exports
export const playBGM = (track: BGMTrack) => getAudioManager().playBGM(track);
export const playSFX = (sfxId: string) => getAudioManager().playSFX(sfxId);
export const playVictory = () => getAudioManager().playVictory();
export const initAudio = () => getAudioManager().init();

// Settings exports
export const setBGMMuted = (muted: boolean) => getAudioManager().setBGMMuted(muted);
export const setSFXMuted = (muted: boolean) => getAudioManager().setSFXMuted(muted);
export const setMasterVolume = (level: number) => getAudioManager().setMasterVolume(level);
export const isBGMMuted = () => getAudioManager().isBGMMuted();
export const isSFXMuted = () => getAudioManager().isSFXMuted();
export const getMasterVolume = () => getAudioManager().getMasterVolume();

// ═══ AUDIO MANAGER END ═══


// ════════════════════════════════════════════════════════════════════════════
// MODULE 9: LoadingScreen.tsx
// PASTE CONTENT BELOW (remove 'export' keywords, keep React import reference)
// ════════════════════════════════════════════════════════════════════════════

// Assets to preload
const PRELOAD_IMAGES = [
  '/img/business-sprites.png',
  '/img/staff-sprites.png',
  '/img/avatar-sprites.png',
  '/img/ui-sprites.png',
  '/img/nav-sprites.png',
  '/img/rank-sprites.png',
  '/img/status-sprites.png',
  '/img/loading-bg.png',
  '/img/logo.png',
];

const PRELOAD_AUDIO = [
  '/audio/bgm/main.mp3',
  '/audio/bgm/danger.mp3',
  '/audio/bgm/jail.mp3',
  '/audio/bgm/success.mp3',
  '/audio/sfx/heat/alert.mp3',
  '/audio/sfx/heat/caught.mp3',
  '/audio/sfx/heat/paid.mp3',
  '/audio/sfx/heat/reduce.mp3',
  '/audio/sfx/heat/release.mp3',
  '/audio/sfx/heat/siren.mp3',
  '/audio/sfx/money/bonus.mp3',
  '/audio/sfx/money/buy.mp3',
  '/audio/sfx/money/cash.mp3',
  '/audio/sfx/money/collect.mp3',
  '/audio/sfx/money/jackpot.mp3',
  '/audio/sfx/progress/complete.mp3',
  '/audio/sfx/progress/levelup.mp3',
  '/audio/sfx/progress/milestone.mp3',
  '/audio/sfx/progress/unlock.mp3',
  '/audio/sfx/progress/upgrade.mp3',
  '/audio/sfx/ui/click.mp3',
  '/audio/sfx/ui/error.mp3',
  '/audio/sfx/ui/success.mp3',
];

const LOADING_MESSAGES = [
  "Warming up the money printer...",
  "Bribing the loading bar...",
  "Counting unmarked bills...",
  "Establishing offshore accounts...",
  "Silencing witnesses...",
  "Greasing some palms...",
  "Laundering the pixels...",
  "Recruiting associates...",
  "Shredding the evidence...",
  "Buying the judges...",
];

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState(LOADING_MESSAGES[0]);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const totalAssets = PRELOAD_IMAGES.length + PRELOAD_AUDIO.length;
    let loadedAssets = 0;

    const updateProgress = () => {
      if (!isMounted) return;
      loadedAssets++;
      const newProgress = Math.round((loadedAssets / totalAssets) * 100);
      setProgress(newProgress);

      // Update message periodically (only for active effect)
      if (loadedAssets % 5 === 0) {
        setMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
      }

      if (loadedAssets >= totalAssets) {
        setIsComplete(true);
      }
    };

    // Preload images
    PRELOAD_IMAGES.forEach(src => {
      const img = new Image();
      img.onload = updateProgress;
      img.onerror = updateProgress; // Count even on error to not block
      img.src = src;
    });

    // Preload audio
    PRELOAD_AUDIO.forEach(src => {
      const audio = new Audio();
      audio.oncanplaythrough = updateProgress;
      audio.onerror = updateProgress; // Count even on error
      audio.src = src;
    });

    // Rotate messages while loading
    const messageInterval = setInterval(() => {
      if (isMounted && !isComplete) {
        setMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
      }
    }, 2000);

    return () => {
      isMounted = false;
      clearInterval(messageInterval);
    };
  }, []);

  const handleStart = () => {
    // Initialize audio on user interaction
    initAudio();
    onComplete();
  };

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center z-[9999]"
      style={{
        backgroundImage: 'url(/img/loading-bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: '#0a0a1a', // Fallback
      }}
    >
      {/* Overlay for better contrast */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-8 max-w-sm w-full">
        {/* Logo */}
        <img
          src="/img/logo.png"
          alt="Syndicate Inc."
          className="w-64 h-auto drop-shadow-2xl"
          style={{ filter: 'drop-shadow(0 0 20px rgba(255,215,0,0.3))' }}
        />

        {/* Progress Section */}
        <div className="w-full space-y-3">
          {/* Progress Bar */}
          <div
            className="w-full h-3 rounded-full overflow-hidden"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #ffd700, #ffaa00, #ffd700)',
                boxShadow: '0 0 10px rgba(255,215,0,0.5)',
              }}
            />
          </div>

          {/* Percentage */}
          <div className="text-center text-white/80 text-sm font-bold">
            {progress}%
          </div>

          {/* Loading Message */}
          <div
            className="text-center text-sm italic min-h-[40px] flex items-center justify-center"
            style={{ color: 'rgba(255,215,0,0.8)' }}
          >
            {message}
          </div>
        </div>

        {/* Start Button */}
        {isComplete && (
          <button
            onClick={handleStart}
            className="px-12 py-4 rounded-xl font-bold text-xl uppercase tracking-widest transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #ffd700 0%, #ffaa00 50%, #ffd700 100%)',
              color: '#000',
              boxShadow: '0 0 30px rgba(255,215,0,0.5), inset 0 2px 4px rgba(255,255,255,0.3)',
              textShadow: '0 1px 2px rgba(0,0,0,0.2)',
            }}
          >
            Start
          </button>
        )}
      </div>

      {/* Version / Credits */}
      <div className="absolute bottom-4 text-center text-white/30 text-xs">
        v1.0 • Made with crime
      </div>
    </div>
  );
};

export default LoadingScreen;


// ════════════════════════════════════════════════════════════════════════════
// END OF MODULES - MAIN COMPONENT BELOW
// ════════════════════════════════════════════════════════════════════════════


export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER – fake Scrolly feed tabs */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN – central game area (phone frame) */}
      <main className="flex flex-1 items-center justify-center px-4 py-3">
        <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
          {/* Fake “feed card” top bar inside the phone */}
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Scrolly Game
            </span>
            <span className="text-[9px] opacity-70">#NoCodeJam</span>
          </div>

          {/* The game lives INSIDE this phone frame */}
          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <GameSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER – tiny version text */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// ✅ THIS IS THE ONLY PART YOU EDIT FOR THE JAM
// Replace this entire GameSandbox component with the one AI generates.
// Keep the name `GameSandbox` and the `FC` type.

// -----------------------------------------------------------------------------
// GAME COMPONENT
// -----------------------------------------------------------------------------

const GameSandbox: FC = () => {
  // Core Game State
  const [cash, setCash] = useState<Decimal>(new Decimal(CONSTANTS.INITIAL_STATE.CASH));
  const [ventures, setVentures] = useState(
    VENTURE_DATA.map(v => ({ ...v, owned: 0, progress: 0, timer: 0 }))
  );

  // Heat & Jail State
  const [heat, setHeat] = useState(CONSTANTS.INITIAL_STATE.HEAT);
  const [peakCash, setPeakCash] = useState<Decimal>(new Decimal(CONSTANTS.INITIAL_STATE.PEAK_CASH));
  const [isJailed, setIsJailed] = useState(false);
  const [jailEndTime, setJailEndTime] = useState<number | null>(null);

  // Modal & UI State
  const [activeModal, setActiveModal] = useState<'avatar' | 'settings' | 'heat' | 'prosperity' | null>(null);
  const [showCaughtModal, setShowCaughtModal] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [tempAvatar, setTempAvatar] = useState(0);
  const [sfxMuted, setSfxMuted] = useState(false);
  const [bgmMuted, setBgmMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [buyModifier, setBuyModifier] = useState<BuyModifier>('x1');

  // Page navigation
  const [currentPage, setCurrentPage] = useState<'main' | 'empire' | 'staff' | 'upgrades'>('main');
  const [empireTab, setEmpireTab] = useState<'ventures' | 'statistics'>('ventures');
  const [staffTab, setStaffTab] = useState<'hired' | 'available'>('available');
  const [selectedVenture, setSelectedVenture] = useState<number | null>(null);

  // Staff ownership (true = hired)
  const [staff, setStaff] = useState<boolean[]>(Array(12).fill(false));

  // Statistics tracking
  const [stats, setStats] = useState({ totalBribed: new Decimal(0), timesJailed: 0, timeInJail: 0 });
  const [revenueDisplayMode, setRevenueDisplayMode] = useState<'s' | 'm' | 'h'>('s');

  // Upgrades (true = purchased)
  const [upgrades, setUpgrades] = useState<boolean[]>(Array(UPGRADE_DATA.length).fill(false));

  // Milestone modal: which milestone is tapped to show benefit
  const [tappedMilestone, setTappedMilestone] = useState<number | null>(null);

  // Global milestones modal
  const [showGlobalMilestones, setShowGlobalMilestones] = useState(false);
  const [tappedGlobalMilestone, setTappedGlobalMilestone] = useState<number | null>(null);

  // Toast for save confirmation
  const [saveToast, setSaveToast] = useState(false);

  // Debug mode (toggle with 'D' key)
  const [showDebug, setShowDebug] = useState(false);

  // Loading screen state
  const [isLoading, setIsLoading] = useState(true);

  // Keyboard listener for debug toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'd' || e.key === 'D') setShowDebug(prev => !prev);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Derived state
  const currentTitle = getCurrentTitle(peakCash);
  // Calculate true potential rev/s from all owned ventures (with upgrades + milestones)
  const revenuePerSecond = ventures.reduce((acc, v) => {
    if (v.owned === 0) return acc;
    const { revenueMult, speedMult } = getUpgradeMultipliers(v.id, upgrades);
    const { effectiveTime, effectiveRevenue } = getEffectiveStats(v.id, v.baseRevenue, v.baseTime, v.owned, ventures);
    const finalTime = effectiveTime / speedMult.toNumber();
    const finalRevenue = effectiveRevenue.mul(revenueMult);
    return acc.add(finalRevenue.div(finalTime / 1000));
  }, new Decimal(0));
  const jailTimeRemaining = jailEndTime ? Math.max(0, jailEndTime - Date.now()) : 0;

  // Helpers (use ensureDecimal to handle HMR losing prototypes)
  const safeCash = ensureDecimal(cash);
  const canAfford = (cost: Decimal | number) => safeCash.gte(cost);

  // Actions
  const buyVenture = (id: number, count: number = 1) => {
    let purchased = 0;
    setVentures(prev => prev.map(v => {
      if (v.id !== id) return v;
      let newOwned = v.owned;
      let totalCost = new Decimal(0);
      for (let i = 0; i < count; i++) {
        const cost = calculateCost(v.baseCost, newOwned, v.costMultiplier);
        if (safeCash.sub(totalCost).gte(cost)) {
          totalCost = totalCost.add(cost);
          newOwned++;
          purchased++;
        } else {
          break;
        }
      }
      if (purchased > 0) {
        setCash(c => ensureDecimal(c).sub(totalCost));
        // Increase heat on purchase (once per transaction)
        setHeat(h => Math.min(1, h + CONSTANTS.HEAT.PER_PURCHASE * purchased));
        playSFX('money/buy');
        return { ...v, owned: newOwned };
      }
      return v;
    }));
    if (purchased === 0) {
      playSFX('ui/error');
    }
  };

  const manualTrigger = (id: number) => {
    setVentures(prev => prev.map(v => {
      if (v.id !== id || v.timer > 0) return v;
      playSFX('money/collect');
      return { ...v, timer: 0.1 };
    }));
  };

  // Heat reduction (costs 60x revenue/s to reduce 10%)
  const reduceHeat = () => {
    const cost = revenuePerSecond.mul(CONSTANTS.HEAT.REDUCTION_COST_MULT);
    if (safeCash.gte(cost) && heat > 0) {
      setCash(c => ensureDecimal(c).sub(cost));
      setHeat(h => Math.max(0, h - 0.1));
    }
  };

  // Bribe handler (costs 600x revenue/s, resets heat to 50%)
  const payBribe = () => {
    const bribeCost = revenuePerSecond.mul(CONSTANTS.HEAT.BRIBE_COST_MULT);
    if (safeCash.gte(bribeCost)) {
      setCash(c => ensureDecimal(c).sub(bribeCost));
      setHeat(CONSTANTS.HEAT.BRIBE_HEAT_RESET);
      setShowCaughtModal(false);
      playSFX('heat/paid');
    } else {
      // Can't afford bribe - go to jail
      sendToJail(1);
    }
  };

  // Decline bribe - pay fine or go to jail
  const declineBribe = () => {
    const fineCost = revenuePerSecond.mul(CONSTANTS.HEAT.FINE_COST_MULT);
    if (safeCash.gte(fineCost)) {
      setCash(c => ensureDecimal(c).sub(fineCost));
      sendToJail(1);
    } else {
      // Can't pay fine - longer jail time
      sendToJail(1.5);
    }
  };

  // Send to jail (multiplier affects sentence length)
  const sendToJail = (multiplier: number) => {
    const jailMinutes = currentTitle.jailMinutes * multiplier;
    const jailMs = jailMinutes * 60 * 1000;
    setJailEndTime(Date.now() + jailMs);
    setIsJailed(true);
    setHeat(0);
    setShowCaughtModal(false);
    playSFX('heat/jail');
    playBGM('jail');
  };

  // Caught check interval
  useEffect(() => {
    const checkInterval = setInterval(() => {
      if (isJailed || showCaughtModal) return;

      if (heat >= CONSTANTS.HEAT.CAUGHT_THRESHOLD) {
        const probability = (heat - CONSTANTS.HEAT.CAUGHT_THRESHOLD) * CONSTANTS.HEAT.CAUGHT_SENSITIVITY;
        if (Math.random() < probability) {
          setShowCaughtModal(true);
          playSFX('heat/bribe');
        }
      }
    }, CONSTANTS.HEAT.CAUGHT_CHECK_INTERVAL_SEC * 1000);

    return () => clearInterval(checkInterval);
  }, [heat, isJailed, showCaughtModal]);

  // Jail countdown check
  useEffect(() => {
    if (!isJailed || !jailEndTime) return;

    const checkJail = setInterval(() => {
      if (Date.now() >= jailEndTime) {
        setIsJailed(false);
        setJailEndTime(null);
        playSFX('heat/release');
        playBGM('main');
      }
    }, 1000);

    return () => clearInterval(checkJail);
  }, [isJailed, jailEndTime]);

  // DEBUG: Heat increases 2% per second for testing
  useEffect(() => {
    if (!CONSTANTS.DEBUG.ENABLED) return;
    const debugInterval = setInterval(() => {
      if (!isJailed) {
        setHeat(h => Math.min(1, h + CONSTANTS.DEBUG.HEAT_PER_SECOND));
      }
    }, 1000);
    return () => clearInterval(debugInterval);
  }, [isJailed]);

  // Game Loop (with upgrade multipliers and staff auto-collection)
  useEffect(() => {
    const interval = setInterval(() => {
      setVentures(prev => {
        let earned = new Decimal(0);
        const nextVentures = prev.map(v => {
          let newTimer = v.timer;
          const hasStaff = staff[v.id - 1]; // Staff auto-runs this venture

          // Get upgrade multipliers for this venture
          const { revenueMult, speedMult } = getUpgradeMultipliers(v.id, upgrades);
          const { effectiveTime, effectiveRevenue } = getEffectiveStats(v.id, v.baseRevenue, v.baseTime, v.owned, prev);
          const finalTime = effectiveTime / speedMult.toNumber();
          const finalRevenue = effectiveRevenue.mul(revenueMult);

          // Auto-start for staffed ventures
          if (hasStaff && v.owned > 0 && newTimer === 0) {
            newTimer = 0.1;
          }

          // Run timer if active
          if (newTimer > 0) {
            newTimer += CONSTANTS.MATH.TICK_RATE_MS;
            if (newTimer >= finalTime) {
              // Cycle Complete
              earned = earned.add(finalRevenue);
              newTimer = hasStaff ? 0.1 : 0; // Auto-restart if staffed
            }
          }

          return { ...v, timer: newTimer, progress: Math.min(100, (newTimer / finalTime) * 100) };
        });

        if (earned.gt(0)) {
          setCash(c => {
            const safeC = ensureDecimal(c);
            const newCash = safeC.add(earned);
            setPeakCash(peak => Decimal.max(ensureDecimal(peak), newCash));
            return newCash;
          });
        }
        return nextVentures;
      });
    }, CONSTANTS.MATH.TICK_RATE_MS);

    return () => clearInterval(interval);
  }, [staff, upgrades]);

  // Save game state to localStorage
  const saveGame = () => {
    const save = {
      version: 1,
      cash,
      peakCash,
      ventures: ventures.map(v => ({ id: v.id, owned: v.owned, timer: v.timer, progress: v.progress })),
      staff,
      upgrades,
      stats,
      heat,
      selectedAvatar,
      lastSave: Date.now()
    };
    localStorage.setItem('syndicateInc_save', JSON.stringify(save));
    console.log('[Syndicate Inc] Game saved');
  };

  // Load game state from localStorage
  useEffect(() => {
    const raw = localStorage.getItem('syndicateInc_save');
    if (!raw) return;

    try {
      const save = JSON.parse(raw);
      if (save.version === 1) {
        setCash(save.cash || 0);
        setPeakCash(save.peakCash || 0);
        setVentures(prev => prev.map(v => {
          const saved = save.ventures.find((s: any) => s.id === v.id);
          return saved ? { ...v, owned: saved.owned, timer: saved.timer, progress: saved.progress } : v;
        }));
        setStaff(save.staff || Array(12).fill(false));
        setUpgrades(save.upgrades || Array(48).fill(false));
        setStats(save.stats || { totalBribed: 0, timesJailed: 0, timeInJail: 0 });
        setHeat(save.heat || 0);
        setSelectedAvatar(save.selectedAvatar || 0);
        console.log('[Syndicate Inc] Game loaded from save');
      }
    } catch (e) {
      console.error('[Syndicate Inc] Failed to load save:', e);
    }
  }, []);

  // Auto-save every 60 seconds
  useEffect(() => {
    const saveInterval = setInterval(saveGame, 60_000);
    return () => clearInterval(saveInterval);
  }, [cash, peakCash, ventures, staff, upgrades, stats, heat, selectedAvatar]);

  // Audio initialization
  const [audioInitialized, setAudioInitialized] = useState(false);

  // Initialize audio on first user interaction
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!audioInitialized) {
        initAudio().then(() => {
          setAudioInitialized(true);
          // Sync audio manager with existing settings state
          setBGMMuted(bgmMuted);
          setSFXMuted(sfxMuted);
          setMasterVolume(volume / 100);
          if (!bgmMuted) {
            playBGM('main');
          }
        });
        window.removeEventListener('click', handleFirstInteraction);
        window.removeEventListener('touchstart', handleFirstInteraction);
      }
    };
    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);
    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, [audioInitialized]);

  // Sync audio settings when UI toggles change
  useEffect(() => {
    if (audioInitialized) {
      setBGMMuted(bgmMuted);
      if (!bgmMuted) {
        playBGM(isJailed ? 'jail' : heat > 0.75 ? 'danger' : 'main');
      }
    }
  }, [bgmMuted, audioInitialized]);

  useEffect(() => {
    if (audioInitialized) {
      setSFXMuted(sfxMuted);
    }
  }, [sfxMuted, audioInitialized]);

  useEffect(() => {
    if (audioInitialized) {
      setMasterVolume(volume / 100);
    }
  }, [volume, audioInitialized]);

  // Switch BGM based on heat level (not when jailed or muted)
  useEffect(() => {
    if (!audioInitialized || bgmMuted || isJailed) return;
    if (heat > 0.75) {
      playBGM('danger');
    } else {
      playBGM('main');
    }
  }, [heat > 0.75, audioInitialized, bgmMuted, isJailed]);



  return (
    <div className="w-full h-full flex justify-center" style={{ backgroundColor: '#0a0a12' }}>
      <div className="w-[400px] h-full flex flex-col font-sans relative" style={{ backgroundColor: CONSTANTS.THEME.BG }}>

        {/* Loading Screen */}
        {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}

        {/* DEBUG OVERLAY - Press 'D' to toggle */}
        {showDebug && (
          <div className="absolute inset-0 z-[100] pointer-events-none p-2" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
            <div className="text-[10px] font-mono text-green-400 space-y-1">
              <div className="font-bold text-yellow-400 mb-2">DEBUG MODE (Press D to close)</div>
              <div className="font-bold">Cycle Durations:</div>
              {ventures.map(v => {
                const { revenueMult, speedMult } = getUpgradeMultipliers(v.id, upgrades);
                const { effectiveTime, effectiveRevenue } = getEffectiveStats(v.id, v.baseRevenue, v.baseTime, v.owned, ventures);
                const finalTime = effectiveTime / speedMult.toNumber();
                const finalRevenue = effectiveRevenue.mul(revenueMult);
                const hasStaff = staff[v.id - 1];
                return (
                  <div key={v.id} className="flex gap-2">
                    <span className="text-white w-24 truncate">{v.name}</span>
                    <span className="text-cyan-300">{(finalTime / 1000).toFixed(2)}s</span>
                    <span className="text-green-300">{formatMoney(finalRevenue)}</span>
                    <span className="text-yellow-300">x{v.owned}</span>
                    {hasStaff && <span className="text-purple-300">👔</span>}
                  </div>
                );
              })}
              <div className="mt-2 font-bold">Multipliers:</div>
              <div>Global Revenue: x{UPGRADE_DATA.filter(u => u.ventureId === null && u.effect.type === 'revenue' && upgrades[u.id - 1]).reduce((acc, u) => acc.mul(u.effect.multiplier), new Decimal(1)).toString()}</div>
              <div>Global Speed: x{UPGRADE_DATA.filter(u => u.ventureId === null && u.effect.type === 'speed' && upgrades[u.id - 1]).reduce((acc, u) => acc.mul(u.effect.multiplier), new Decimal(1)).toString()}</div>
            </div>
          </div>
        )}

        {/* Save Toast Notification */}
        {saveToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg text-sm font-bold animate-bounce"
            style={{ backgroundColor: CONSTANTS.THEME.SUCCESS, color: '#000' }}>
            💾 Game Saved!
          </div>
        )}

        {/* TOP BAR */}
        <div className="shrink-0 px-3 py-2" style={{ background: 'linear-gradient(180deg, #2d1f5e 0%, transparent 100%)' }}>
          <div className="flex items-center gap-3">

            {/* Avatar Button */}
            {(() => {
              const avatarSprite = CONSTANTS.AVATARS[selectedAvatar];
              const scale = 40 / Math.max(avatarSprite.w, avatarSprite.h);
              return (
                <button className="shrink-0 flex flex-col items-center"
                  onClick={() => { setTempAvatar(selectedAvatar); setActiveModal('avatar'); }}>
                  <div className="w-10 h-10 overflow-hidden flex items-center justify-center">
                    <div style={{
                      width: avatarSprite.w * scale,
                      height: avatarSprite.h * scale,
                      backgroundImage: 'url(/img/avatar-sprites.png)',
                      backgroundPosition: `-${avatarSprite.x * scale}px -${avatarSprite.y * scale}px`,
                      backgroundSize: `${560 * scale}px ${477 * scale}px`,
                    }} />
                  </div>
                  <span className="text-[8px] mt-0.5 font-bold" style={{ color: CONSTANTS.THEME.PRIMARY }}>
                    {currentTitle.name}
                  </span>
                </button>
              );
            })()}

            {/* Cash & Stats */}
            <div className="flex-1 min-w-0">
              {/* Main Cash */}
              <div className="text-2xl font-black tracking-tight drop-shadow-[0_0_15px_rgba(255,215,0,0.4)]"
                style={{ color: CONSTANTS.THEME.PRIMARY }}>
                {formatMoney(cash)}
              </div>
              {/* Revenue per second */}
              <div className="text-[10px] font-bold" style={{ color: CONSTANTS.THEME.SUCCESS }}>
                +{formatMoney(revenuePerSecond)}/s
              </div>

              {/* Heat & Prosperity Bars */}
              <div className="flex gap-2 mt-1">
                {/* Heat Bar - Opens modal */}
                <button className="flex-1 text-left" onClick={() => setActiveModal('heat')}>
                  <div className="flex justify-between text-[8px] mb-0.5">
                    <span style={{ color: heat >= 0.7 ? CONSTANTS.THEME.DANGER : CONSTANTS.THEME.TEXT_MUTED }}>
                      🔥 Heat
                    </span>
                    <span style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>{Math.floor(heat * 100)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${heat * 100}%`,
                        background: heat < 0.5
                          ? CONSTANTS.THEME.SUCCESS
                          : heat < 0.7
                            ? CONSTANTS.THEME.WARNING
                            : CONSTANTS.THEME.DANGER
                      }}
                    />
                  </div>
                </button>

                {/* Prosperity Bar - Opens modal */}
                <button className="flex-1 text-left" onClick={() => setActiveModal('prosperity')}>
                  <div className="flex justify-between text-[8px] mb-0.5">
                    <span style={{ color: CONSTANTS.THEME.ACCENT }}>⭐ Prosperity</span>
                    <span style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                      {CONSTANTS.TITLES.findIndex(t => t.name === currentTitle.name) + 1}/12
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${((CONSTANTS.TITLES.findIndex(t => t.name === currentTitle.name) + 1) / 12) * 100}%`,
                        background: `linear-gradient(90deg, ${CONSTANTS.THEME.ACCENT}, ${CONSTANTS.THEME.PRIMARY})`
                      }}
                    />
                  </div>
                </button>
              </div>
            </div>

            {/* Hamburger Menu */}
            <button className="shrink-0 w-8 h-8 flex flex-col items-center justify-center gap-1 rounded-lg"
              onClick={() => setActiveModal('settings')}
              style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
              <div className="w-4 h-0.5 rounded-full" style={{ backgroundColor: CONSTANTS.THEME.TEXT }}></div>
              <div className="w-4 h-0.5 rounded-full" style={{ backgroundColor: CONSTANTS.THEME.TEXT }}></div>
              <div className="w-4 h-0.5 rounded-full" style={{ backgroundColor: CONSTANTS.THEME.TEXT }}></div>
            </button>

          </div>
        </div>


        {/* MID SECTION: Racket List + Sidebar */}
        <div className="flex-1 flex overflow-hidden">

          {/* 2. RACKET LIST (with hidden scrollbar) */}
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {ventures.map((v, index) => {
              // Calculate milestone and effective stats
              const { milestonesReached, nextMilestone } = getMilestoneInfo(v.owned, v.milestones);
              const { revenueMult, speedMult } = getUpgradeMultipliers(v.id, upgrades);
              const { effectiveTime: baseEffectiveTime, effectiveRevenue: baseEffectiveRevenue } = getEffectiveStats(v.id, v.baseRevenue, v.baseTime, v.owned, ventures);
              const effectiveTime = baseEffectiveTime / speedMult.toNumber();
              const effectiveRevenue = baseEffectiveRevenue.mul(revenueMult);

              // Calculate buy amounts based on modifier
              let buyCount = 1;
              if (buyModifier === 'x10') buyCount = 10;
              else if (buyModifier === 'x50') buyCount = 50;
              else if (buyModifier === 'xMax') {
                // Calculate max affordable
                let maxCount = 0;
                let testCost = new Decimal(0);
                while (safeCash.gte(testCost.add(calculateCost(v.baseCost, v.owned + maxCount, v.costMultiplier)))) {
                  testCost = testCost.add(calculateCost(v.baseCost, v.owned + maxCount, v.costMultiplier));
                  maxCount++;
                  if (maxCount > 1000) break; // Safety cap
                }
                buyCount = Math.max(1, maxCount);
              } else if (buyModifier === 'xNext') {
                buyCount = Math.max(1, nextMilestone - v.owned);
              }

              const bulkCost = calculateBulkCost(v.baseCost, v.owned, buyCount, v.costMultiplier);
              const isAffordable = canAfford(bulkCost);

              // Calculate revenue increase from buying (with proper self-revenue milestone bonuses)
              // Uses getSelfRevenueMultiplier to calculate bonuses at current and future owned counts
              const currentSelfMult = getSelfRevenueMultiplier(v.owned, v.milestones);
              const futureSelfMult = getSelfRevenueMultiplier(v.owned + buyCount, v.milestones);

              // Current revenue: baseRevenue * owned * currentMultipliers
              const currentRevenue = v.baseRevenue.mul(v.owned).mul(currentSelfMult).mul(revenueMult);
              // Future revenue: baseRevenue * (owned + buyCount) * futureMultipliers
              const futureRevenue = v.baseRevenue.mul(v.owned + buyCount).mul(futureSelfMult).mul(revenueMult);
              const revenueIncrease = futureRevenue.sub(currentRevenue);

              // LOCKING LOGIC: 3-state system
              const firstUnitCost = calculateCost(v.baseCost, 0, v.costMultiplier);
              const isLocked = v.id > 1 && safeCash.lt(firstUnitCost) && v.owned === 0; // Can't afford first unit (except venture 1)
              const canRun = v.owned > 0; // Need at least 1 to run collections

              if (isLocked) {
                return (
                  <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl border border-white/10" style={{ backgroundColor: 'rgba(20, 20, 30, 0.8)' }}>
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-white/5 grayscale opacity-50">
                      {(() => {
                        const lockSprite = CONSTANTS.UI_ICONS[2];
                        const lockScale = 24 / Math.max(lockSprite.w, lockSprite.h);
                        return <div style={{
                          width: lockSprite.w * lockScale, height: lockSprite.h * lockScale,
                          backgroundImage: 'url(/img/ui-sprites.png)',
                          backgroundPosition: `-${lockSprite.x * lockScale}px -${lockSprite.y * lockScale}px`,
                          backgroundSize: `${270 * lockScale}px ${149 * lockScale}px`
                        }} />;
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-white tracking-widest opacity-90">???</div>
                      <div className="text-[10px] text-gray-300 font-mono font-bold">Need {formatMoney(firstUnitCost)} to unlock</div>
                    </div>
                  </div>
                );
              }

              // FIRST PURCHASE CARD (Unlocked but owned=0)
              if (v.owned === 0) {
                return (
                  <button key={v.id}
                    onClick={() => buyVenture(v.id, 1)}
                    className="w-full flex items-center gap-4 p-4 rounded-xl transition-all hover:scale-[1.02] active:scale-95 shadow-lg group"
                    style={{
                      background: `linear-gradient(135deg, ${CONSTANTS.THEME.PRIMARY}, #ffaa00)`,
                      border: `2px solid #fff`,
                      boxShadow: `0 0 20px -5px ${CONSTANTS.THEME.PRIMARY}`
                    }}>

                    {/* Logo (No frame, just image) */}
                    {(() => {
                      const scale = 60 / Math.max(v.sprite.w, v.sprite.h);
                      return <div className="shrink-0 drop-shadow-md group-hover:animate-bounce" style={{
                        width: v.sprite.w * scale,
                        height: v.sprite.h * scale,
                        backgroundImage: 'url(/img/business-sprites.png)',
                        backgroundPosition: `-${v.sprite.x * scale}px -${v.sprite.y * scale}px`,
                        backgroundSize: `${560 * scale}px ${417 * scale}px`,
                      }} />;
                    })()}

                    {/* Text Content */}
                    <div className="flex-1 text-left">
                      <div className="text-black font-black text-lg leading-tight uppercase tracking-wide">
                        UNLOCK {v.name}
                      </div>
                      <div className="text-black/80 font-bold text-xs mt-0.5">
                        Cost: {formatMoney(firstUnitCost)}
                      </div>
                    </div>

                    {/* Arrow / Action Icon */}
                    <div className="text-black text-2xl font-black animate-pulse">
                      ➤
                    </div>
                  </button>
                );
              }

              const isRunning = v.timer > 0;
              const progressPercent = v.progress;
              const cycleDurationSec = effectiveTime / 1000;
              const isFastCycle = cycleDurationSec <= 0.1; // <= 0.1s triggers continuous bar
              // For display: time remaining with 0.1s precision for cycles < 10s
              const timeRemainingSec = isRunning
                ? (effectiveTime * (100 - progressPercent)) / 100 / 1000
                : cycleDurationSec;
              // Right timer: uses same format as cycleDisplay (moved formatCycleTime before this)
              const formatCycleTime = (seconds: number): string => {
                if (seconds >= 60) {
                  const h = Math.floor(seconds / 3600);
                  const m = Math.floor((seconds % 3600) / 60);
                  const s = Math.floor(seconds % 60);
                  if (h > 0) return `${h}h${m}m${s}s`;
                  return `${m}m${s}s`;
                }
                return seconds >= 10 ? `${Math.round(seconds)}s` : `${seconds.toFixed(1)}s`;
              };
              const timerDisplay = formatCycleTime(timeRemainingSec);
              // Left text cycle duration: reuses formatCycleTime
              const cycleDisplay = formatCycleTime(cycleDurationSec);

              return (
                <div key={v.id}
                  className={`relative p-3 rounded-xl border-2 transition-all ${isRunning ? 'opacity-100' : 'opacity-75'}`}
                  style={{
                    backgroundColor: isRunning ? CONSTANTS.THEME.CARD : CONSTANTS.THEME.SURFACE,
                    borderColor: isRunning ? CONSTANTS.THEME.SUCCESS : CONSTANTS.THEME.PRIMARY + '30',
                    boxShadow: isRunning ? `0 0 20px ${CONSTANTS.THEME.SUCCESS}40, inset 0 0 30px ${CONSTANTS.THEME.SUCCESS}10` : '0 4px 15px rgba(0,0,0,0.3)'
                  }}>

                  {/* Main content: Icon left + Right side stacked */}
                  <div className="flex gap-3">
                    {/* Left: Glossy Icon Button - Click to collect */}
                    <button
                      onClick={() => canRun && manualTrigger(v.id)}
                      disabled={!canRun}
                      className={`shrink-0 flex flex-col items-center transition-transform ${canRun ? 'active:scale-95' : 'opacity-50 cursor-not-allowed'}`}
                    >
                      {(() => {
                        const containerSize = 52;
                        const scale = containerSize / Math.max(v.sprite.w, v.sprite.h);
                        return (
                          <div className={`h-[52px] w-[52px] flex items-center justify-center rounded-xl overflow-hidden relative ${isRunning ? 'animate-pulse' : ''}`}
                            style={{
                              background: 'linear-gradient(135deg, #3d2266 0%, #1a1a3e 100%)',
                              boxShadow: isRunning
                                ? `0 0 20px ${CONSTANTS.THEME.SUCCESS}, inset 0 0 10px rgba(255,255,255,0.2)`
                                : `0 0 15px ${CONSTANTS.THEME.PRIMARY}50, inset 0 2px 4px rgba(255,255,255,0.15)`,
                              border: `2px solid ${isRunning ? CONSTANTS.THEME.SUCCESS : CONSTANTS.THEME.PRIMARY}`
                            }}>
                            {/* Shimmer Effect - Only show if NO manager is hired (manual clicks needed) */}
                            {/* Shimmer Effect - Only show if NO manager is hired (manual clicks needed) */}
                            {staff[v.id - 1] === false && (
                              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-yellow-200 to-transparent z-10 w-[200%] animate-[shimmer_1s_infinite] translate-x-[-100%]" style={{ mixBlendMode: 'plus-lighter', opacity: 0.8 }} />
                            )}
                            <div
                              style={{
                                width: v.sprite.w * scale,
                                height: v.sprite.h * scale,
                                backgroundImage: 'url(/img/business-sprites.png)',
                                backgroundPosition: `-${v.sprite.x * scale}px -${v.sprite.y * scale}px`,
                                backgroundSize: `${560 * scale}px ${417 * scale}px`,
                              }}
                            />
                          </div>
                        );
                      })()}
                      {/* Owned / Next Milestone */}
                      <div className="text-[8px] font-bold mt-0.5" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                        {v.owned}/{nextMilestone === Infinity ? v.mru : nextMilestone}
                      </div>
                    </button>

                    {/* Right side: Title + Controls stacked */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      {/* Title row */}
                      <div className="text-sm font-bold text-white truncate">{v.name}</div>

                      {/* Controls row: Manager + Rev + Cost + Buy */}
                      <div className="flex items-center gap-1">
                        {/* Manager Slot */}
                        <div className="w-7 h-7 shrink-0 rounded flex items-center justify-center"
                          style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px dashed rgba(255,255,255,0.3)' }}>
                          {(() => {
                            const badgeSprite = CONSTANTS.STATUS_ICONS[4];
                            const badgeScale = 24 / Math.max(badgeSprite.w, badgeSprite.h);
                            return <div style={{
                              width: badgeSprite.w * badgeScale, height: badgeSprite.h * badgeScale,
                              backgroundImage: 'url(/img/status-sprites.png)',
                              backgroundPosition: `-${badgeSprite.x * badgeScale}px -${badgeSprite.y * badgeScale}px`,
                              backgroundSize: `${450 * badgeScale}px ${104 * badgeScale}px`,
                              opacity: 0.5
                            }} />;
                          })()}
                        </div>

                        {/* Rev + */}
                        <div className="flex-1 text-center">
                          <div className="text-[7px] uppercase" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>Rev+</div>
                          <div className="text-[10px] font-bold truncate" style={{ color: CONSTANTS.THEME.ACCENT }}>
                            +{formatMoney(revenueIncrease)}
                          </div>
                        </div>

                        {/* Cost */}
                        <div className="flex-1 text-center">
                          <div className="text-[7px] uppercase" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>Cost</div>
                          <div className="text-[10px] font-bold truncate" style={{ color: CONSTANTS.THEME.PRIMARY }}>
                            {formatMoney(bulkCost)}
                          </div>
                        </div>

                        {/* Buy Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            buyVenture(v.id, buyCount);
                          }}
                          disabled={!isAffordable}
                          className="w-10 shrink-0 py-0.5 rounded-lg font-bold transition-all active:scale-95"
                          style={isAffordable ? {
                            background: `linear-gradient(135deg, ${CONSTANTS.THEME.PRIMARY} 0%, #ffaa00 100%)`,
                            color: '#000',
                            boxShadow: `0 0 15px ${CONSTANTS.THEME.PRIMARY}40`
                          } : {
                            backgroundColor: 'rgba(255,255,255,0.05)',
                            color: '#555',
                          }}
                        >
                          <div className="text-[8px] uppercase text-center">Buy</div>
                          <div className="text-[9px] text-center">×{buyCount}</div>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* ROW 2: Full-width Progress Bar */}
                  <div className="h-4 rounded-full overflow-hidden relative mt-1.5" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                    {isFastCycle ? (
                      <div className="h-full w-full"
                        style={{
                          background: `repeating-linear-gradient(
                            45deg,
                            ${CONSTANTS.THEME.SUCCESS},
                            ${CONSTANTS.THEME.SUCCESS} 10px,
                            #1a8a4a 10px,
                            #1a8a4a 20px
                          )`,
                          backgroundSize: '200% 100%',
                          animation: 'stripeSlide 8s linear infinite'
                        }} />
                    ) : (
                      <div
                        className="h-full transition-all duration-75"
                        style={{
                          width: `${progressPercent}%`,
                          background: progressPercent >= 100
                            ? 'linear-gradient(90deg, rgb(10, 187, 96), rgb(1, 255, 135))'
                            : 'linear-gradient(90deg, rgb(10, 187, 96), rgb(1, 255, 135))'
                        }}
                      />
                    )}
                    {/* Text overlay inside bar */}
                    <div className="absolute inset-0 flex justify-between items-center px-2">
                      <span className="text-[8px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                        {isFastCycle
                          ? `${formatMoney(effectiveRevenue.div(cycleDurationSec))}/s`
                          : `${formatMoney(effectiveRevenue)} / ${cycleDisplay}`
                        }
                      </span>
                      {!isFastCycle && (
                        <span className="text-[8px] font-mono text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                          {timerDisplay}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Padding for bottom scroll */}
            <div className="h-4"></div>
          </div>

          {/* RIGHT SIDEBAR - BRIGHT */}
          <div className="w-11 flex flex-col items-center py-3 gap-3 shrink-0"
            style={{ backgroundColor: CONSTANTS.THEME.SURFACE, borderLeft: '1px solid rgba(255,215,0,0.2)' }}>

            {/* Buy Modifier Button */}
            <button
              onClick={() => {
                const modifiers: BuyModifier[] = ['x1', 'x10', 'x50', 'xMax', 'xNext'];
                const currentIndex = modifiers.indexOf(buyModifier);
                setBuyModifier(modifiers[(currentIndex + 1) % modifiers.length]);
              }}
              className="h-10 w-10 rounded-lg flex flex-col items-center justify-center text-[8px] font-bold transition-all active:scale-95"
              style={{
                background: `linear-gradient(135deg, ${CONSTANTS.THEME.PRIMARY}40, ${CONSTANTS.THEME.ACCENT}40)`,
                border: `1px solid ${CONSTANTS.THEME.PRIMARY}`,
                color: CONSTANTS.THEME.PRIMARY
              }}>
              <div className="text-[10px]">{buyModifier === 'xMax' ? 'MAX' : buyModifier === 'xNext' ? 'NXT' : buyModifier.toUpperCase()}</div>
            </button>

            {/* Save Button */}
            <button
              onClick={() => {
                saveGame();
                setSaveToast(true);
                setTimeout(() => setSaveToast(false), 2000);
              }}
              className="h-10 w-10 rounded-lg flex flex-col items-center justify-center text-[8px] font-bold transition-all active:scale-95"
              style={{
                background: `linear-gradient(135deg, ${CONSTANTS.THEME.ACCENT}40, ${CONSTANTS.THEME.SUCCESS}40)`,
                border: `1px solid ${CONSTANTS.THEME.ACCENT}`,
                color: CONSTANTS.THEME.ACCENT
              }}>
              {(() => {
                const saveSprite = CONSTANTS.UI_ICONS[3];
                const saveScale = 30 / Math.max(saveSprite.w, saveSprite.h);
                return <div style={{
                  width: saveSprite.w * saveScale, height: saveSprite.h * saveScale,
                  backgroundImage: 'url(/img/ui-sprites.png)',
                  backgroundPosition: `-${saveSprite.x * saveScale}px -${saveSprite.y * saveScale}px`,
                  backgroundSize: `${270 * saveScale}px ${149 * saveScale}px`
                }} />;
              })()}
            </button>
          </div>
        </div>

        {/* BOTTOM NAVIGATION BAR */}
        <div className="shrink-0 h-14 flex items-center justify-around px-2 text-[9px] uppercase tracking-widest font-bold"
          style={{
            background: `linear-gradient(0deg, ${CONSTANTS.THEME.SURFACE} 0%, ${CONSTANTS.THEME.CARD} 100%)`,
            borderTop: '1px solid rgba(255,215,0,0.3)'
          }}>
          <button onClick={() => setCurrentPage(currentPage === 'empire' ? 'main' : 'empire')}
            className="flex flex-col items-center transition-all">
            {(() => {
              const sprite = CONSTANTS.NAV_ICONS[0];
              const scale = 40 / Math.max(sprite.w, sprite.h);
              return <div style={{
                width: sprite.w * scale, height: sprite.h * scale,
                backgroundImage: 'url(/img/nav-sprites.png)',
                backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                backgroundSize: `${640 * scale}px ${211 * scale}px`,
                filter: currentPage === 'empire' ? 'none' : 'grayscale(50%) opacity(0.6)'
              }} />;
            })()}
          </button>
          <button onClick={() => setCurrentPage(currentPage === 'staff' ? 'main' : 'staff')}
            className="relative flex flex-col items-center transition-all">
            {(() => {
              const sprite = CONSTANTS.NAV_ICONS[1];
              const scale = 40 / Math.max(sprite.w, sprite.h);
              return <div style={{
                width: sprite.w * scale, height: sprite.h * scale,
                backgroundImage: 'url(/img/nav-sprites.png)',
                backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                backgroundSize: `${640 * scale}px ${211 * scale}px`,
                filter: currentPage === 'staff' ? 'none' : 'grayscale(50%) opacity(0.6)'
              }} />;
            })()}
            {/* Red dot if affordable staff available */}
            {STAFF_DATA.some(s => !staff[s.id - 1] && safeCash.gte(s.cost)) && (
              <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </button>
          <button onClick={() => setCurrentPage(currentPage === 'upgrades' ? 'main' : 'upgrades')}
            className="relative flex flex-col items-center transition-all">
            {(() => {
              const sprite = CONSTANTS.NAV_ICONS[2];
              const scale = 40 / Math.max(sprite.w, sprite.h);
              return <div style={{
                width: sprite.w * scale, height: sprite.h * scale,
                backgroundImage: 'url(/img/nav-sprites.png)',
                backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                backgroundSize: `${640 * scale}px ${211 * scale}px`,
                filter: currentPage === 'upgrades' ? 'none' : 'grayscale(50%) opacity(0.6)'
              }} />;
            })()}
            {/* Red dot if affordable upgrade available */}
            {UPGRADE_DATA.some(u => !upgrades[u.id - 1] && safeCash.gte(u.cost)) && (
              <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </button>
          <button onClick={() => {
            if (confirm('⚠️ Reset all game progress?\n\nThis will delete all ventures, upgrades, staff, and cash. This cannot be undone!')) {
              localStorage.removeItem('syndicateInc_save');
              window.location.reload();
            }
          }}
            className="flex flex-col items-center gap-1 transition-all"
            style={{ color: '#ff4444' }}>
            <span className="text-lg">🗑️</span>
            <span>Reset</span>
          </button>
        </div>

        {/* EMPIRE PAGE - Full Screen Overlay */}
        {currentPage === 'empire' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setCurrentPage('main')} className="w-6 h-6 flex items-center justify-center">
                {(() => {
                  const sprite = CONSTANTS.UI_ICONS[0];
                  const scale = 20 / Math.max(sprite.w, sprite.h);
                  return <div style={{
                    width: sprite.w * scale, height: sprite.h * scale,
                    backgroundImage: 'url(/img/ui-sprites.png)',
                    backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                    backgroundSize: `${270 * scale}px ${149 * scale}px`
                  }} />;
                })()}
              </button>
              <span className="font-bold" style={{ color: CONSTANTS.THEME.PRIMARY }}>Empire</span>
              <div className="w-6"></div>
            </div>
            <div className="flex border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setEmpireTab('ventures')} className="flex-1 py-2 text-sm font-bold"
                style={{
                  color: empireTab === 'ventures' ? CONSTANTS.THEME.PRIMARY : CONSTANTS.THEME.TEXT_MUTED,
                  borderBottom: empireTab === 'ventures' ? `2px solid ${CONSTANTS.THEME.PRIMARY}` : '2px solid transparent'
                }}>Ventures</button>
              <button onClick={() => setEmpireTab('statistics')} className="flex-1 py-2 text-sm font-bold"
                style={{
                  color: empireTab === 'statistics' ? CONSTANTS.THEME.PRIMARY : CONSTANTS.THEME.TEXT_MUTED,
                  borderBottom: empireTab === 'statistics' ? `2px solid ${CONSTANTS.THEME.PRIMARY}` : '2px solid transparent'
                }}>Statistics</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 [&::-webkit-scrollbar]:hidden">
              {empireTab === 'ventures' && (
                <div className="grid grid-cols-3 gap-2">
                  {ventures.map((v) => {
                    const isUnlocked = v.owned > 0;
                    const { nextMilestone } = getMilestoneInfo(v.owned, v.milestones);
                    const scale = 50 / Math.max(v.sprite.w, v.sprite.h);
                    return (
                      <button key={v.id} onClick={() => isUnlocked && setSelectedVenture(v.id)} disabled={!isUnlocked}
                        className="p-2 rounded-xl flex flex-col items-center gap-1"
                        style={{
                          backgroundColor: CONSTANTS.THEME.SURFACE, opacity: isUnlocked ? 1 : 0.5,
                          border: `1px solid ${isUnlocked ? CONSTANTS.THEME.PRIMARY + '50' : 'rgba(255,255,255,0.1)'}`
                        }}>
                        <div className="w-[50px] h-[50px] flex items-center justify-center rounded-lg overflow-hidden"
                          style={{ backgroundColor: 'rgba(0,0,0,0.3)', filter: isUnlocked ? 'none' : 'grayscale(100%)' }}>
                          {isUnlocked ? <div style={{
                            width: v.sprite.w * scale, height: v.sprite.h * scale,
                            backgroundImage: 'url(/img/business-sprites.png)',
                            backgroundPosition: `-${v.sprite.x * scale}px -${v.sprite.y * scale}px`,
                            backgroundSize: `${560 * scale}px ${417 * scale}px`
                          }} /> : (() => {
                            const lockSprite = CONSTANTS.UI_ICONS[2];
                            const lockScale = 24 / Math.max(lockSprite.w, lockSprite.h);
                            return <div style={{
                              width: lockSprite.w * lockScale, height: lockSprite.h * lockScale,
                              backgroundImage: 'url(/img/ui-sprites.png)',
                              backgroundPosition: `-${lockSprite.x * lockScale}px -${lockSprite.y * lockScale}px`,
                              backgroundSize: `${270 * lockScale}px ${149 * lockScale}px`,
                              opacity: 0.5
                            }} />;
                          })()}
                        </div>
                        <div className="text-[9px] font-bold text-white text-center truncate w-full">{v.name}</div>
                        <div className="text-[8px]" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                          {isUnlocked ? `${v.owned}/${nextMilestone === Infinity ? v.mru : nextMilestone}` : 'Locked'}
                        </div>
                      </button>
                    );
                  })}
                  {/* Global Milestones Icon - inside grid */}
                  <button onClick={() => setShowGlobalMilestones(true)}
                    className="p-2 rounded-xl flex flex-col items-center gap-1"
                    style={{
                      backgroundColor: CONSTANTS.THEME.SURFACE,
                      border: `1px solid ${CONSTANTS.THEME.PRIMARY}50`
                    }}>
                    <div className="w-[50px] h-[50px] flex items-center justify-center rounded-lg overflow-hidden"
                      style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
                      {(() => {
                        const globeSprite = CONSTANTS.UI_ICONS[5];
                        const globeScale = 28 / Math.max(globeSprite.w, globeSprite.h);
                        return <div style={{
                          width: globeSprite.w * globeScale, height: globeSprite.h * globeScale,
                          backgroundImage: 'url(/img/ui-sprites.png)',
                          backgroundPosition: `-${globeSprite.x * globeScale}px -${globeSprite.y * globeScale}px`,
                          backgroundSize: `${270 * globeScale}px ${149 * globeScale}px`
                        }} />;
                      })()}
                    </div>
                    <div className="text-[9px] font-bold text-white text-center truncate w-full">Global</div>
                    <div className="text-[8px]" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                      {(() => {
                        const minOwned = Math.min(...ventures.map(v => v.owned));
                        const reached = GLOBAL_MILESTONES.filter(m => minOwned >= m.minOwned).length;
                        return `${reached}/${GLOBAL_MILESTONES.length}`;
                      })()}
                    </div>
                  </button>
                </div>
              )}
              {empireTab === 'statistics' && (
                <div className="space-y-2">
                  {[
                    { label: 'Ventures Unlocked', value: `${ventures.filter(v => v.owned > 0).length}/12` },
                    { label: 'Total Owned', value: ventures.reduce((a, v) => a + v.owned, 0).toLocaleString() },
                    { label: 'Peak Cash', value: formatMoney(peakCash) },
                    { label: 'Current Cash', value: formatMoney(cash) },
                    {
                      label: `Revenue/${revenueDisplayMode}`, value: formatMoney(revenueDisplayMode === 's' ? revenuePerSecond : revenueDisplayMode === 'm' ? revenuePerSecond.mul(60) : revenuePerSecond.mul(3600)),
                      onClick: () => setRevenueDisplayMode(m => m === 's' ? 'm' : m === 'm' ? 'h' : 's')
                    },
                    { label: 'Total Bribed', value: formatMoney(stats.totalBribed) },
                    { label: 'Times Jailed', value: stats.timesJailed.toString() },
                    { label: 'Time in Jail', value: `${Math.floor(stats.timeInJail / 60)}m` },
                  ].map((stat, i) => (
                    <button key={i} onClick={stat.onClick} className="w-full flex justify-between items-center p-3 rounded-xl"
                      style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
                      <span className="text-sm" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>{stat.label}</span>
                      <span className="text-sm font-bold" style={{ color: CONSTANTS.THEME.PRIMARY }}>{stat.value}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STAFF PAGE - Full Screen Overlay */}
        {currentPage === 'staff' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setCurrentPage('main')} className="w-6 h-6 flex items-center justify-center">
                {(() => {
                  const sprite = CONSTANTS.UI_ICONS[0];
                  const scale = 20 / Math.max(sprite.w, sprite.h);
                  return <div style={{
                    width: sprite.w * scale, height: sprite.h * scale,
                    backgroundImage: 'url(/img/ui-sprites.png)',
                    backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                    backgroundSize: `${270 * scale}px ${149 * scale}px`
                  }} />;
                })()}
              </button>
              <span className="font-bold" style={{ color: CONSTANTS.THEME.PRIMARY }}>Staff</span>
              <div className="w-6"></div>
            </div>
            <div className="flex border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setStaffTab('hired')} className="flex-1 py-2 text-sm font-bold"
                style={{
                  color: staffTab === 'hired' ? CONSTANTS.THEME.PRIMARY : CONSTANTS.THEME.TEXT_MUTED,
                  borderBottom: staffTab === 'hired' ? `2px solid ${CONSTANTS.THEME.PRIMARY}` : '2px solid transparent'
                }}>Hired ({staff.filter(Boolean).length})</button>
              <button onClick={() => setStaffTab('available')} className="flex-1 py-2 text-sm font-bold"
                style={{
                  color: staffTab === 'available' ? CONSTANTS.THEME.PRIMARY : CONSTANTS.THEME.TEXT_MUTED,
                  borderBottom: staffTab === 'available' ? `2px solid ${CONSTANTS.THEME.PRIMARY}` : '2px solid transparent'
                }}>Available ({staff.filter(s => !s).length})</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 [&::-webkit-scrollbar]:hidden">
              {STAFF_DATA.filter(s => staffTab === 'hired' ? staff[s.id - 1] : !staff[s.id - 1]).map(s => {
                const venture = VENTURE_DATA.find(v => v.id === s.ventureId)!;
                const canAfford = safeCash.gte(s.cost);
                return (
                  <div key={s.id} className="p-3 rounded-xl flex items-center gap-3" style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
                    <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden"
                      style={{ backgroundColor: CONSTANTS.THEME.PRIMARY + '20' }}>
                      {(() => {
                        const scale = 48 / Math.max(s.sprite.w, s.sprite.h);
                        return (
                          <div style={{
                            width: s.sprite.w * scale,
                            height: s.sprite.h * scale,
                            backgroundImage: 'url(/img/staff-sprites.png)',
                            backgroundPosition: `-${s.sprite.x * scale}px -${s.sprite.y * scale}px`,
                            backgroundSize: `${632 * scale}px ${437 * scale}px`
                          }} />
                        );
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-white truncate">{s.name}</div>
                      <div className="text-xs" style={{ color: CONSTANTS.THEME.ACCENT }}>{s.title}</div>
                      <div className="text-[10px]" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>→ {venture.name}</div>
                    </div>
                    {staffTab === 'available' && (
                      <button onClick={() => { if (canAfford) { setCash(c => c.sub(s.cost)); setStaff(p => { const n = [...p]; n[s.id - 1] = true; return n; }); playSFX('progress/staff'); } }}
                        disabled={!canAfford} className="px-3 py-2 rounded-lg font-bold text-xs"
                        style={canAfford ? { background: `linear-gradient(135deg, ${CONSTANTS.THEME.SUCCESS}, #00cc88)`, color: '#000' }
                          : { backgroundColor: 'rgba(255,255,255,0.1)', color: '#555' }}>
                        <div>Hire</div><div className="text-[9px]">{formatMoney(s.cost)}</div>
                      </button>
                    )}
                    {staffTab === 'hired' && <div className="px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1"
                      style={{ backgroundColor: CONSTANTS.THEME.SUCCESS + '20', color: CONSTANTS.THEME.SUCCESS }}>
                      {(() => {
                        const checkSprite = CONSTANTS.UI_ICONS[4];
                        const checkScale = 14 / Math.max(checkSprite.w, checkSprite.h);
                        return <div style={{
                          width: checkSprite.w * checkScale, height: checkSprite.h * checkScale,
                          backgroundImage: 'url(/img/ui-sprites.png)',
                          backgroundPosition: `-${checkSprite.x * checkScale}px -${checkSprite.y * checkScale}px`,
                          backgroundSize: `${270 * checkScale}px ${149 * checkScale}px`
                        }} />;
                      })()}
                      Active
                    </div>}
                  </div>
                );
              })}
              {staffTab === 'hired' && staff.filter(Boolean).length === 0 && (
                <div className="text-center py-8" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                  <div className="text-3xl mb-2">👔</div><div>No staff hired yet</div><div className="text-xs mt-1">Check the Available tab</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* UPGRADES PAGE - Full Screen Overlay */}
        {currentPage === 'upgrades' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setCurrentPage('main')} className="w-6 h-6 flex items-center justify-center">
                {(() => {
                  const sprite = CONSTANTS.UI_ICONS[0];
                  const scale = 20 / Math.max(sprite.w, sprite.h);
                  return <div style={{
                    width: sprite.w * scale, height: sprite.h * scale,
                    backgroundImage: 'url(/img/ui-sprites.png)',
                    backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                    backgroundSize: `${270 * scale}px ${149 * scale}px`
                  }} />;
                })()}
              </button>
              <span className="font-bold" style={{ color: CONSTANTS.THEME.PRIMARY }}>Upgrades ({upgrades.filter(Boolean).length}/{UPGRADE_DATA.length})</span>
              <div className="w-6"></div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 [&::-webkit-scrollbar]:hidden"
              ref={(el) => {
                // Auto-scroll to first unpurchased upgrade using scrollTop
                if (el && !el.dataset.scrolled) {
                  el.dataset.scrolled = 'true';
                  const firstUnpurchased = UPGRADE_DATA.findIndex((u, i) => {
                    const prevOwned = i === 0 || upgrades[UPGRADE_DATA[i - 1].id - 1];
                    return prevOwned && !upgrades[u.id - 1];
                  });
                  if (firstUnpurchased > 0) {
                    const target = el.children[firstUnpurchased] as HTMLElement;
                    if (target) {
                      setTimeout(() => {
                        // Scroll so target is at top with small padding
                        el.scrollTop = target.offsetTop - el.offsetTop;
                      }, 50);
                    }
                  }
                }
              }}>
              {UPGRADE_DATA.map((upgrade, idx) => {
                const isOwned = upgrades[upgrade.id - 1];
                const prevOwned = idx === 0 || upgrades[UPGRADE_DATA[idx - 1].id - 1];
                const isLocked = !prevOwned && !isOwned;
                const canAfford = safeCash.gte(upgrade.cost);
                const venture = upgrade.ventureId ? VENTURE_DATA.find(v => v.id === upgrade.ventureId) : null;
                const isGlobal = upgrade.ventureId === null;

                const effectLabel = upgrade.effect.type === 'speed' ? `x${upgrade.effect.multiplier.toString()} Speed`
                  : upgrade.effect.type === 'heat' ? `-${new Decimal(1).sub(upgrade.effect.multiplier).mul(100).toNumber()}% Heat`
                    : `x${upgrade.effect.multiplier.toString()} Revenue`;

                return (
                  <div key={upgrade.id} className={`p-3 rounded-xl flex items-center gap-3 ${isLocked ? 'opacity-40' : ''}`}
                    style={{
                      backgroundColor: isGlobal ? CONSTANTS.THEME.ACCENT + '15' : CONSTANTS.THEME.SURFACE,
                      border: isGlobal ? `1px solid ${CONSTANTS.THEME.ACCENT}40` : '1px solid transparent'
                    }}>
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 overflow-hidden"
                      style={{ backgroundColor: isOwned ? CONSTANTS.THEME.SUCCESS + '30' : isGlobal ? CONSTANTS.THEME.ACCENT + '30' : CONSTANTS.THEME.PRIMARY + '20' }}>
                      {(() => {
                        // For venture-specific upgrades, always show venture icon
                        if (venture) {
                          const scale = 28 / Math.max(venture.sprite.w, venture.sprite.h);
                          return <div style={{
                            width: venture.sprite.w * scale, height: venture.sprite.h * scale,
                            backgroundImage: 'url(/img/business-sprites.png)',
                            backgroundPosition: `-${venture.sprite.x * scale}px -${venture.sprite.y * scale}px`,
                            backgroundSize: `${560 * scale}px ${417 * scale}px`
                          }} />;
                        }
                        // For global upgrades, show globe icon
                        if (isGlobal) {
                          const globeSprite = CONSTANTS.UI_ICONS[5];
                          const globeScale = 22 / Math.max(globeSprite.w, globeSprite.h);
                          return <div style={{
                            width: globeSprite.w * globeScale, height: globeSprite.h * globeScale,
                            backgroundImage: 'url(/img/ui-sprites.png)',
                            backgroundPosition: `-${globeSprite.x * globeScale}px -${globeSprite.y * globeScale}px`,
                            backgroundSize: `${270 * globeScale}px ${149 * globeScale}px`
                          }} />;
                        }
                        return null;
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-white truncate">{upgrade.name}</div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-bold"
                          style={{
                            backgroundColor: upgrade.effect.type === 'speed' ? CONSTANTS.THEME.ACCENT + '30' : CONSTANTS.THEME.PRIMARY + '30',
                            color: upgrade.effect.type === 'speed' ? CONSTANTS.THEME.ACCENT : CONSTANTS.THEME.PRIMARY
                          }}>{effectLabel}</span>
                      </div>
                      <div className="text-[9px] italic truncate" style={{ color: 'rgba(255,255,255,0.4)' }}>"{upgrade.flavor}"</div>
                    </div>
                    {!isOwned && !isLocked && (
                      <button onClick={() => { if (canAfford) { setCash(c => c.sub(upgrade.cost)); setUpgrades(p => { const n = [...p]; n[upgrade.id - 1] = true; return n; }); playSFX('progress/upgrade'); } }}
                        disabled={!canAfford} className="px-3 py-2 rounded-lg font-bold text-xs shrink-0"
                        style={canAfford ? { background: `linear-gradient(135deg, ${CONSTANTS.THEME.PRIMARY}, #ffaa00)`, color: '#000' }
                          : { backgroundColor: 'rgba(255,255,255,0.1)', color: '#555' }}>
                        <div>Buy</div><div className="text-[9px]">{formatMoney(upgrade.cost)}</div>
                      </button>
                    )}
                    {isOwned && <div className="px-3 py-2 rounded-lg text-xs font-bold shrink-0"
                      style={{ backgroundColor: CONSTANTS.THEME.SUCCESS + '20', color: CONSTANTS.THEME.SUCCESS }}>Owned</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* AVATAR MODAL */}
        {activeModal === 'avatar' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setActiveModal(null)} className="w-6 h-6 flex items-center justify-center">
                {(() => {
                  const sprite = CONSTANTS.UI_ICONS[0];
                  const scale = 20 / Math.max(sprite.w, sprite.h);
                  return <div style={{
                    width: sprite.w * scale, height: sprite.h * scale,
                    backgroundImage: 'url(/img/ui-sprites.png)',
                    backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                    backgroundSize: `${270 * scale}px ${149 * scale}px`
                  }} />;
                })()}
              </button>
              <span className="font-bold" style={{ color: CONSTANTS.THEME.PRIMARY }}>Choose Avatar</span>
              <div className="w-6"></div>
            </div>

            {/* Social Logins (Disabled) */}
            <div className="px-4 py-3 space-y-2">
              <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>Connect Account (Coming Soon)</div>
              <button disabled className="w-full py-2 rounded-lg opacity-30 border" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>🔗 Google</button>
              <button disabled className="w-full py-2 rounded-lg opacity-30 border" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>🔗 Facebook</button>
              <button disabled className="w-full py-2 rounded-lg opacity-30 border" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>🔗 X (Twitter)</button>
            </div>

            {/* Avatar Grid */}
            <div className="flex-1 overflow-y-auto px-4 py-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>Select Avatar</div>
              <div className="grid grid-cols-4 gap-2">
                {CONSTANTS.AVATARS.map((sprite, i) => {
                  const containerSize = 70;
                  const scale = containerSize / Math.max(sprite.w, sprite.h);
                  return (
                    <button key={i}
                      onClick={() => setTempAvatar(i)}
                      className="aspect-square rounded-xl border-2 overflow-hidden flex items-center justify-center transition-all"
                      style={{
                        borderColor: tempAvatar === i ? CONSTANTS.THEME.PRIMARY : 'rgba(255,255,255,0.1)',
                        backgroundColor: tempAvatar === i ? CONSTANTS.THEME.PRIMARY + '20' : CONSTANTS.THEME.SURFACE,
                        boxShadow: tempAvatar === i ? `0 0 15px ${CONSTANTS.THEME.PRIMARY}40` : 'none'
                      }}>
                      <div style={{
                        width: sprite.w * scale,
                        height: sprite.h * scale,
                        backgroundImage: 'url(/img/avatar-sprites.png)',
                        backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                        backgroundSize: `${560 * scale}px ${477 * scale}px`,
                      }} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-3 px-4 py-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setActiveModal(null)}
                className="flex-1 py-3 rounded-xl font-bold"
                style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>Cancel</button>
              <button onClick={() => { setSelectedAvatar(tempAvatar); setActiveModal(null); }}
                className="flex-1 py-3 rounded-xl font-bold"
                style={{ background: `linear-gradient(135deg, ${CONSTANTS.THEME.PRIMARY}, #ffaa00)`, color: '#000' }}>Save</button>
            </div>
          </div>
        )}

        {/* MILESTONE MODAL - Grid layout */}
        {selectedVenture !== null && (() => {
          const v = ventures.find(vent => vent.id === selectedVenture);
          if (!v) return null;
          const { milestonesReached } = getMilestoneInfo(v.owned, v.milestones);

          const tappedInfo = tappedMilestone !== null && tappedMilestone < v.milestones.length ? {
            milestone: v.milestones[tappedMilestone],
            isReached: v.owned >= v.milestones[tappedMilestone].threshold
          } : null;

          return (
            <div className="absolute inset-0 z-[60] flex items-center justify-center"
              style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
              onClick={() => { setSelectedVenture(null); setTappedMilestone(null); }}>
              <div className="w-[92%] max-w-[360px] rounded-2xl overflow-hidden"
                style={{ backgroundColor: CONSTANTS.THEME.CARD }}
                onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div className="p-3 border-b flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                  <div className="font-bold text-white">{v.name}</div>
                  <button onClick={() => { setSelectedVenture(null); setTappedMilestone(null); }} className="w-6 h-6 flex items-center justify-center">
                    {(() => {
                      const sprite = CONSTANTS.UI_ICONS[1];
                      const scale = 18 / Math.max(sprite.w, sprite.h);
                      return <div style={{
                        width: sprite.w * scale, height: sprite.h * scale,
                        backgroundImage: 'url(/img/ui-sprites.png)',
                        backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                        backgroundSize: `${270 * scale}px ${149 * scale}px`
                      }} />;
                    })()}
                  </button>
                </div>

                {/* 6-Column Grid of Milestones - Scrollable */}
                <div className="p-3 max-h-[240px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  <div className="grid grid-cols-6 gap-1.5">
                    {v.milestones.map((milestone, i) => {
                      const isReached = v.owned >= milestone.threshold;
                      const scale = 32 / Math.max(v.sprite.w, v.sprite.h);
                      return (
                        <button key={i}
                          onClick={() => setTappedMilestone(tappedMilestone === i ? null : i)}
                          className={`aspect-square rounded-lg flex flex-col items-center justify-center transition-all ${tappedMilestone === i ? 'ring-2 ring-yellow-400' : ''}`}
                          style={{
                            backgroundColor: isReached ? CONSTANTS.THEME.SUCCESS + '30' : CONSTANTS.THEME.SURFACE,
                            border: `1px solid ${isReached ? CONSTANTS.THEME.SUCCESS + '50' : 'rgba(255,255,255,0.1)'}`
                          }}>
                          {/* Icon or Lock */}
                          <div className="w-8 h-8 flex items-center justify-center">
                            {isReached ? (
                              <div style={{
                                width: v.sprite.w * scale, height: v.sprite.h * scale,
                                backgroundImage: 'url(/img/business-sprites.png)',
                                backgroundPosition: `-${v.sprite.x * scale}px -${v.sprite.y * scale}px`,
                                backgroundSize: `${560 * scale}px ${417 * scale}px`
                              }} />
                            ) : (() => {
                              const lockSprite = CONSTANTS.UI_ICONS[2];
                              const lockScale = 20 / Math.max(lockSprite.w, lockSprite.h);
                              return <div style={{
                                width: lockSprite.w * lockScale, height: lockSprite.h * lockScale,
                                backgroundImage: 'url(/img/ui-sprites.png)',
                                backgroundPosition: `-${lockSprite.x * lockScale}px -${lockSprite.y * lockScale}px`,
                                backgroundSize: `${270 * lockScale}px ${149 * lockScale}px`,
                                opacity: 0.4
                              }} />;
                            })()}
                          </div>
                          {/* Threshold Number */}
                          <div className={`text-[8px] font-bold ${isReached ? 'text-green-400' : 'text-white/40'}`}>
                            {milestone.threshold}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Benefit Text Bar (shows when milestone is tapped) */}
                <div className="h-12 px-3 flex items-center justify-center border-t"
                  style={{ borderColor: 'rgba(255,255,255,0.1)', backgroundColor: CONSTANTS.THEME.SURFACE }}>
                  {tappedInfo ? (() => {
                    const target = tappedInfo.milestone.target ?? 'self';
                    const targetName = target === 'self'
                      ? v.name
                      : (VENTURE_DATA.find(vent => vent.id === target)?.name || `Venture ${target}`);
                    return (
                      <div className="text-center">
                        <span className={`text-sm font-bold ${tappedInfo.isReached ? 'text-green-400' : 'text-white/60'}`}>
                          {targetName} {tappedInfo.milestone.type} x{tappedInfo.milestone.multiplier.toString()}
                        </span>
                        <span className="text-xs ml-2" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                          ({tappedInfo.milestone.threshold} owned)
                        </span>
                      </div>
                    );
                  })() : (
                    <span className="text-xs" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                      Tap a milestone to see its benefit
                    </span>
                  )}
                </div>

                {/* Progress Summary */}
                <div className="p-3 border-t text-center" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                  <span className="text-xs" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                    Progress: {milestonesReached}/{v.milestones.length} milestones
                  </span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* GLOBAL MILESTONES MODAL */}
        {showGlobalMilestones && (() => {
          const minOwnedAcrossAll = Math.min(...ventures.map(v => v.owned));
          const globalMilestonesReached = GLOBAL_MILESTONES.filter(m => minOwnedAcrossAll >= m.minOwned).length;
          const tappedGlobalInfo = tappedGlobalMilestone !== null && tappedGlobalMilestone < GLOBAL_MILESTONES.length ? {
            milestone: GLOBAL_MILESTONES[tappedGlobalMilestone],
            isReached: minOwnedAcrossAll >= GLOBAL_MILESTONES[tappedGlobalMilestone].minOwned
          } : null;

          return (
            <div className="absolute inset-0 z-[60] flex items-center justify-center"
              style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
              onClick={() => { setShowGlobalMilestones(false); setTappedGlobalMilestone(null); }}>
              <div className="w-[92%] max-w-[360px] rounded-2xl overflow-hidden"
                style={{ backgroundColor: CONSTANTS.THEME.CARD }}
                onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div className="p-3 border-b flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                  <div className="font-bold text-white flex items-center gap-2">
                    {(() => {
                      const sprite = CONSTANTS.UI_ICONS[5];
                      const scale = 20 / Math.max(sprite.w, sprite.h);
                      return <div style={{
                        width: sprite.w * scale, height: sprite.h * scale,
                        backgroundImage: 'url(/img/ui-sprites.png)',
                        backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                        backgroundSize: `${270 * scale}px ${149 * scale}px`
                      }} />;
                    })()}
                    Global Milestones
                  </div>
                  <button onClick={() => { setShowGlobalMilestones(false); setTappedGlobalMilestone(null); }} className="w-6 h-6 flex items-center justify-center">
                    {(() => {
                      const sprite = CONSTANTS.UI_ICONS[1];
                      const scale = 18 / Math.max(sprite.w, sprite.h);
                      return <div style={{
                        width: sprite.w * scale, height: sprite.h * scale,
                        backgroundImage: 'url(/img/ui-sprites.png)',
                        backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                        backgroundSize: `${270 * scale}px ${149 * scale}px`
                      }} />;
                    })()}
                  </button>
                </div>

                {/* Grid of Global Milestones - Scrollable */}
                <div className="p-3 max-h-[240px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  <div className="grid grid-cols-6 gap-1.5">
                    {GLOBAL_MILESTONES.map((milestone, i) => {
                      const isReached = minOwnedAcrossAll >= milestone.minOwned;
                      return (
                        <button key={i}
                          onClick={() => setTappedGlobalMilestone(tappedGlobalMilestone === i ? null : i)}
                          className={`aspect-square rounded-lg flex flex-col items-center justify-center transition-all ${tappedGlobalMilestone === i ? 'ring-2 ring-yellow-400' : ''}`}
                          style={{
                            backgroundColor: isReached ? CONSTANTS.THEME.SUCCESS + '30' : CONSTANTS.THEME.SURFACE,
                            border: `1px solid ${isReached ? CONSTANTS.THEME.SUCCESS + '50' : 'rgba(255,255,255,0.1)'}`
                          }}>
                          <span className={`text-lg ${isReached ? '' : 'opacity-40'}`}>
                            {milestone.type === 'speed' ? '⚡' : '💰'}
                          </span>
                          <div className={`text-[8px] font-bold ${isReached ? 'text-green-400' : 'text-white/40'}`}>
                            {milestone.minOwned}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Benefit Text Bar */}
                <div className="h-12 px-3 flex items-center justify-center border-t"
                  style={{ borderColor: 'rgba(255,255,255,0.1)', backgroundColor: CONSTANTS.THEME.SURFACE }}>
                  {tappedGlobalInfo ? (
                    <div className="text-center">
                      <span className={`text-sm font-bold ${tappedGlobalInfo.isReached ? 'text-green-400' : 'text-white/60'}`}>
                        All Ventures {tappedGlobalInfo.milestone.type} x{tappedGlobalInfo.milestone.multiplier.toString()}
                      </span>
                      <span className="text-xs ml-2" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                        ({tappedGlobalInfo.milestone.minOwned} each)
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                      Tap a milestone to see its benefit
                    </span>
                  )}
                </div>

                {/* Progress Summary */}
                <div className="p-3 border-t text-center" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                  <span className="text-xs" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                    Min owned across all: {minOwnedAcrossAll} • {globalMilestonesReached}/{GLOBAL_MILESTONES.length} unlocked
                  </span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* SETTINGS MODAL */}
        {activeModal === 'settings' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setActiveModal(null)} className="w-6 h-6 flex items-center justify-center">
                {(() => {
                  const sprite = CONSTANTS.UI_ICONS[0];
                  const scale = 20 / Math.max(sprite.w, sprite.h);
                  return <div style={{
                    width: sprite.w * scale, height: sprite.h * scale,
                    backgroundImage: 'url(/img/ui-sprites.png)',
                    backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                    backgroundSize: `${270 * scale}px ${149 * scale}px`
                  }} />;
                })()}
              </button>
              <span className="font-bold" style={{ color: CONSTANTS.THEME.PRIMARY }}>Settings</span>
              <div className="w-6"></div>
            </div>

            {/* Settings Content */}
            <div className="flex-1 px-4 py-4 space-y-4">
              {/* SFX Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
                <span>🔊 Sound Effects</span>
                <button onClick={() => setSfxMuted(!sfxMuted)}
                  className="w-12 h-6 rounded-full transition-all flex items-center px-1"
                  style={{ backgroundColor: sfxMuted ? '#555' : CONSTANTS.THEME.SUCCESS }}>
                  <div className="w-4 h-4 rounded-full bg-white transition-all" style={{ marginLeft: sfxMuted ? 0 : 'auto' }}></div>
                </button>
              </div>

              {/* BGM Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
                <span>🎵 Background Music</span>
                <button onClick={() => setBgmMuted(!bgmMuted)}
                  className="w-12 h-6 rounded-full transition-all flex items-center px-1"
                  style={{ backgroundColor: bgmMuted ? '#555' : CONSTANTS.THEME.SUCCESS }}>
                  <div className="w-4 h-4 rounded-full bg-white transition-all" style={{ marginLeft: bgmMuted ? 0 : 'auto' }}></div>
                </button>
              </div>

              {/* Volume Slider */}
              <div className="p-3 rounded-xl" style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
                <div className="flex justify-between mb-2">
                  <span>🔈 Master Volume</span>
                  <span style={{ color: CONSTANTS.THEME.PRIMARY }}>{volume}%</span>
                </div>
                <input type="range" min="0" max="100" value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-yellow-400" />
              </div>
            </div>
          </div>
        )}

        {/* HEAT MODAL */}
        {activeModal === 'heat' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setActiveModal(null)} className="w-6 h-6 flex items-center justify-center">
                {(() => {
                  const sprite = CONSTANTS.UI_ICONS[0];
                  const scale = 20 / Math.max(sprite.w, sprite.h);
                  return <div style={{
                    width: sprite.w * scale, height: sprite.h * scale,
                    backgroundImage: 'url(/img/ui-sprites.png)',
                    backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                    backgroundSize: `${270 * scale}px ${149 * scale}px`
                  }} />;
                })()}
              </button>
              <span className="font-bold flex items-center gap-2" style={{ color: CONSTANTS.THEME.DANGER }}>
                {(() => {
                  const heatSprite = CONSTANTS.STATUS_ICONS[0];
                  const heatScale = 20 / Math.max(heatSprite.w, heatSprite.h);
                  return <div style={{
                    width: heatSprite.w * heatScale, height: heatSprite.h * heatScale,
                    backgroundImage: 'url(/img/status-sprites.png)',
                    backgroundPosition: `-${heatSprite.x * heatScale}px -${heatSprite.y * heatScale}px`,
                    backgroundSize: `${450 * heatScale}px ${104 * heatScale}px`
                  }} />;
                })()}
                Heat Level
              </span>
              <div className="w-6"></div>
            </div>

            {/* Heat Info */}
            <div className="flex-1 px-4 py-6 space-y-6">
              {/* Large Heat Bar */}
              <div className="text-center">
                <div className="text-6xl font-black mb-2" style={{
                  color: heat < 0.5 ? CONSTANTS.THEME.SUCCESS : heat < 0.7 ? CONSTANTS.THEME.WARNING : CONSTANTS.THEME.DANGER
                }}>
                  {Math.floor(heat * 100)}%
                </div>
                <div className="h-4 rounded-full overflow-hidden mx-auto max-w-xs" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <div className="h-full transition-all duration-500" style={{
                    width: `${heat * 100}%`,
                    background: heat < 0.5 ? CONSTANTS.THEME.SUCCESS : heat < 0.7 ? CONSTANTS.THEME.WARNING : CONSTANTS.THEME.DANGER
                  }} />
                </div>
              </div>

              {/* Status */}
              <div className="text-center p-4 rounded-xl" style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
                {heat < 0.5 && <div className="text-green-400 font-bold flex items-center justify-center gap-2">
                  {(() => {
                    const checkSprite = CONSTANTS.UI_ICONS[4];
                    const checkScale = 16 / Math.max(checkSprite.w, checkSprite.h);
                    return <div style={{
                      width: checkSprite.w * checkScale, height: checkSprite.h * checkScale,
                      backgroundImage: 'url(/img/ui-sprites.png)',
                      backgroundPosition: `-${checkSprite.x * checkScale}px -${checkSprite.y * checkScale}px`,
                      backgroundSize: `${270 * checkScale}px ${149 * checkScale}px`
                    }} />;
                  })()}
                  SAFE ZONE
                </div>}
                {heat >= 0.5 && heat < 0.7 && <div className="text-yellow-400 font-bold flex items-center justify-center gap-2">
                  {(() => {
                    const warnSprite = CONSTANTS.STATUS_ICONS[1];
                    const warnScale = 18 / Math.max(warnSprite.w, warnSprite.h);
                    return <div style={{
                      width: warnSprite.w * warnScale, height: warnSprite.h * warnScale,
                      backgroundImage: 'url(/img/status-sprites.png)',
                      backgroundPosition: `-${warnSprite.x * warnScale}px -${warnSprite.y * warnScale}px`,
                      backgroundSize: `${450 * warnScale}px ${104 * warnScale}px`
                    }} />;
                  })()}
                  CAUTION
                </div>}
                {heat >= 0.7 && <div className="text-red-400 font-bold flex items-center justify-center gap-2">
                  {(() => {
                    const sirenSprite = CONSTANTS.STATUS_ICONS[2];
                    const sirenScale = 18 / Math.max(sirenSprite.w, sirenSprite.h);
                    return <div style={{
                      width: sirenSprite.w * sirenScale, height: sirenSprite.h * sirenScale,
                      backgroundImage: 'url(/img/status-sprites.png)',
                      backgroundPosition: `-${sirenSprite.x * sirenScale}px -${sirenSprite.y * sirenScale}px`,
                      backgroundSize: `${450 * sirenScale}px ${104 * sirenScale}px`
                    }} />;
                  })()}
                  DANGER - Risk of arrest!
                </div>}
                <div className="text-sm mt-2" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                  Heat increases when you buy businesses. Above 70%, you may get caught!
                </div>
              </div>

              {/* Bribe Info */}
              <div className="p-4 rounded-xl" style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
                <div className="text-sm mb-1" style={{ color: CONSTANTS.THEME.TEXT }}>
                  💰 Pay a bribe to reduce your heat level
                </div>
                <div className="text-xs" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                  Cost: {formatMoney(revenuePerSecond.mul(CONSTANTS.HEAT.REDUCTION_COST_MULT))} for -10% heat
                </div>
              </div>

              {/* Bribe Button */}
              <button
                onClick={() => { reduceHeat(); }}
                disabled={heat === 0 || safeCash.lt(revenuePerSecond.mul(CONSTANTS.HEAT.REDUCTION_COST_MULT))}
                className="w-full py-4 rounded-xl font-bold text-lg transition-all disabled:opacity-40"
                style={{
                  background: heat > 0 ? `linear-gradient(135deg, ${CONSTANTS.THEME.PRIMARY}, #ffaa00)` : CONSTANTS.THEME.SURFACE,
                  color: heat > 0 ? '#000' : CONSTANTS.THEME.TEXT_MUTED
                }}>
                Bribe
              </button>
            </div>
          </div>
        )}

        {/* PROSPERITY MODAL */}
        {activeModal === 'prosperity' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setActiveModal(null)} className="w-6 h-6 flex items-center justify-center">
                {(() => {
                  const sprite = CONSTANTS.UI_ICONS[0];
                  const scale = 20 / Math.max(sprite.w, sprite.h);
                  return <div style={{
                    width: sprite.w * scale, height: sprite.h * scale,
                    backgroundImage: 'url(/img/ui-sprites.png)',
                    backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                    backgroundSize: `${270 * scale}px ${149 * scale}px`
                  }} />;
                })()}
              </button>
              <span className="font-bold" style={{ color: CONSTANTS.THEME.ACCENT }}>⭐ Prosperity Ranks</span>
              <div className="w-6"></div>
            </div>

            {/* Title List */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {CONSTANTS.TITLES.map((title, i) => {
                const safePeak = ensureDecimal(peakCash);
                const isUnlocked = safePeak.gte(title.cashThreshold);
                const isCurrent = title.name === currentTitle.name;
                const nextThreshold = CONSTANTS.TITLES[i + 1]?.cashThreshold || new Decimal(Infinity);
                const progressToNext = isUnlocked && !isCurrent ? 100 :
                  isCurrent ? Math.min(100, safePeak.sub(title.cashThreshold).div(ensureDecimal(nextThreshold).sub(title.cashThreshold)).mul(100).toNumber()) : 0;

                // Prosperity sprite
                const sprite = CONSTANTS.PROSPERITY_ICONS[i];
                const iconSize = 40;
                const scale = iconSize / Math.max(sprite.w, sprite.h);

                return (
                  <div key={i}
                    className={`p-3 rounded-xl border-2 transition-all ${isCurrent ? 'scale-105' : ''}`}
                    style={{
                      backgroundColor: isUnlocked ? CONSTANTS.THEME.SURFACE : 'rgba(0,0,0,0.3)',
                      borderColor: isCurrent ? CONSTANTS.THEME.PRIMARY : 'transparent',
                      opacity: isUnlocked ? 1 : 0.5
                    }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center"
                        style={{ backgroundColor: isUnlocked ? CONSTANTS.THEME.PRIMARY + '30' : 'rgba(255,255,255,0.1)' }}>
                        {isUnlocked ? (
                          <div style={{
                            width: sprite.w * scale,
                            height: sprite.h * scale,
                            backgroundImage: 'url(/img/rank-sprites.png)',
                            backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                            backgroundSize: `${560 * scale}px ${472 * scale}px`,
                          }} />
                        ) : (() => {
                          const lockSprite = CONSTANTS.UI_ICONS[2];
                          const lockScale = 20 / Math.max(lockSprite.w, lockSprite.h);
                          return <div style={{
                            width: lockSprite.w * lockScale, height: lockSprite.h * lockScale,
                            backgroundImage: 'url(/img/ui-sprites.png)',
                            backgroundPosition: `-${lockSprite.x * lockScale}px -${lockSprite.y * lockScale}px`,
                            backgroundSize: `${270 * lockScale}px ${149 * lockScale}px`
                          }} />;
                        })()}
                      </div>
                      <div className="flex-1">
                        <div className="font-bold" style={{ color: isUnlocked ? CONSTANTS.THEME.TEXT : CONSTANTS.THEME.TEXT_MUTED }}>
                          {title.name}
                        </div>
                        <div className="text-[10px]" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                          {isUnlocked ? `Unlocked! Jail: ${title.jailMinutes}min` : `Reach ${formatMoney(title.cashThreshold)}`}
                        </div>
                      </div>
                      <div className="text-right text-xs" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                        {i + 1}/12
                      </div>
                    </div>
                    {isCurrent && (
                      <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                        <div className="h-full transition-all" style={{
                          width: `${progressToNext}%`,
                          background: `linear-gradient(90deg, ${CONSTANTS.THEME.ACCENT}, ${CONSTANTS.THEME.PRIMARY})`
                        }} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CAUGHT MODAL */}
        {showCaughtModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center"
            style={{ backgroundColor: 'rgba(0,0,0,0.9)' }}>
            <div className="mx-4 p-6 rounded-2xl text-center max-w-sm"
              style={{ backgroundColor: CONSTANTS.THEME.SURFACE, border: `2px solid ${CONSTANTS.THEME.DANGER}` }}>
              <div className="text-5xl mb-3">🚨</div>
              <div className="text-xl font-bold mb-2" style={{ color: CONSTANTS.THEME.DANGER }}>BUSTED!</div>
              <div className="text-sm mb-4" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                The feds caught up with your operation. Choose wisely...
              </div>

              {/* Bribe Option */}
              <button onClick={payBribe}
                className="w-full py-3 rounded-xl font-bold mb-3 transition-all hover:scale-105"
                style={{ background: `linear-gradient(135deg, ${CONSTANTS.THEME.PRIMARY}, #ffaa00)`, color: '#000' }}>
                💰 Pay Bribe: {formatMoney(revenuePerSecond.mul(CONSTANTS.HEAT.BRIBE_COST_MULT))}
                <div className="text-[10px] font-normal">Heat reduced to 50%, avoid jail</div>
              </button>

              {/* Decline Option */}
              <button onClick={declineBribe}
                className="w-full py-3 rounded-xl font-bold transition-all hover:scale-105"
                style={{ backgroundColor: CONSTANTS.THEME.CARD, border: `1px solid ${CONSTANTS.THEME.DANGER}` }}>
                🚫 Decline
                <div className="text-[10px] font-normal" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                  Fine: {formatMoney(revenuePerSecond.mul(CONSTANTS.HEAT.FINE_COST_MULT))} + {currentTitle.jailMinutes}min jail
                </div>
              </button>
            </div>
          </div>
        )}

        {/* JAIL SCREEN OVERLAY */}
        {isJailed && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center"
            style={{ backgroundColor: 'rgba(0,0,0,0.95)' }}>
            <div className="text-6xl mb-4">⛓️</div>
            <div className="text-2xl font-bold mb-2" style={{ color: CONSTANTS.THEME.DANGER }}>YOU'RE IN JAIL</div>
            <div className="text-sm mb-4" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>No income while serving time</div>
            <div className="text-4xl font-mono font-bold" style={{ color: CONSTANTS.THEME.PRIMARY }}>
              {Math.floor(jailTimeRemaining / 60_000)}:{String(Math.floor((jailTimeRemaining % 60_000) / 1000)).padStart(2, '0')}
            </div>
            <div className="text-xs mt-2" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>Time Remaining</div>
          </div>
        )}

        {/* DEBUG PANEL */}
        {CONSTANTS.DEBUG.ENABLED && (
          <div className="absolute bottom-16 left-2 z-40 flex gap-1">
            <button
              onClick={() => { setIsJailed(true); setJailEndTime(Date.now() + 10_000); }}
              className="px-2 py-1 rounded text-[8px] font-bold"
              style={{ backgroundColor: CONSTANTS.THEME.DANGER }}>
              🔧 Jail (10s)
            </button>
            <button
              onClick={() => setHeat(0)}
              className="px-2 py-1 rounded text-[8px] font-bold"
              style={{ backgroundColor: CONSTANTS.THEME.SUCCESS }}>
              🔧 Reset Heat
            </button>
            <button
              onClick={() => setShowCaughtModal(true)}
              className="px-2 py-1 rounded text-[8px] font-bold"
              style={{ backgroundColor: CONSTANTS.THEME.WARNING }}>
              🔧 Caught
            </button>
          </div>
        )}

      </div>
    </div>
  );
};