// ═══ TYPES START ═══
// TypeScript interfaces for the game data structures
import Decimal from 'break_infinity.js';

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
