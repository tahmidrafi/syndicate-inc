// ═══ CONSTANTS START ═══
// Tunable game constants
import Decimal from 'break_infinity.js';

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
