// Next, React
import { FC, useState } from 'react';
import pkg from '../../../package.json';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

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
// TUNABLE CONSTANTS (Modify these to balance the game)
// -----------------------------------------------------------------------------
const CONSTANTS = {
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
    { name: 'Street Rat', cashThreshold: 0, jailMinutes: 10 },
    { name: 'Errand Boy', cashThreshold: 1e3, jailMinutes: 15 },
    { name: 'Associate', cashThreshold: 1e6, jailMinutes: 20 },
    { name: 'Made Man', cashThreshold: 1e9, jailMinutes: 30 },
    { name: 'Capo', cashThreshold: 1e12, jailMinutes: 60 },
    { name: 'Underboss', cashThreshold: 1e15, jailMinutes: 120 },
    { name: 'Consigliere', cashThreshold: 1e18, jailMinutes: 240 },
    { name: 'Don', cashThreshold: 1e21, jailMinutes: 360 },
    { name: 'Godfather', cashThreshold: 1e24, jailMinutes: 480 },
    { name: 'Phantom King', cashThreshold: 1e27, jailMinutes: 720 },
    { name: 'Shadow Sovereign', cashThreshold: 1e30, jailMinutes: 1080 },
    { name: 'The All-Father', cashThreshold: 1e33, jailMinutes: 1440 },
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
  // Prosperity icon coordinates (4x3 grid in /img/prosperity-sprites.png)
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
  // Debug settings (set to false for production)
  DEBUG: {
    HEAT_PER_SECOND: 0.02,  // 2% heat increase per second for testing
    ENABLED: true,          // Toggle debug mode
  },
  INITIAL_STATE: {
    CASH: 0,
    HEAT: 0,
    PEAK_CASH: 0,
  }
};

// -----------------------------------------------------------------------------
// DATA DEFINITIONS (Ventures & Upgrades)
// -----------------------------------------------------------------------------
interface VentureDef {
  id: number;
  name: string;
  baseCost: number;
  baseRevenue: number;
  baseTime: number; // ms
  sprite: { x: number; y: number; w: number; h: number };
  mru: number; // Max Required Units
  milestones: number[]; // Milestone thresholds
}

// Sprite sheet: /img/business-sprites.png (4 cols x 3 rows)
const VENTURE_DATA: VentureDef[] = [
  { id: 1, name: "Expired Food", baseCost: 4, baseRevenue: 1, baseTime: 1000, sprite: { x: 9, y: 3, w: 127, h: 131 }, mru: 1000, milestones: [10, 25, 50, 100, 200, 400, 700, 1000] },
  { id: 2, name: "Replica Goods", baseCost: 60, baseRevenue: 20, baseTime: 3000, sprite: { x: 158, y: 5, w: 123, h: 121 }, mru: 1000, milestones: [10, 25, 50, 100, 200, 400, 700, 1000] },
  { id: 3, name: "The Green Room", baseCost: 720, baseRevenue: 90, baseTime: 6000, sprite: { x: 299, y: 3, w: 113, h: 127 }, mru: 1000, milestones: [10, 25, 50, 100, 200, 400, 700, 1000] },
  { id: 4, name: "Protection Racket", baseCost: 8640, baseRevenue: 432, baseTime: 12000, sprite: { x: 432, y: 8, w: 123, h: 105 }, mru: 600, milestones: [6, 15, 30, 60, 120, 240, 420, 600] },
  { id: 5, name: "The Snowline", baseCost: 103680, baseRevenue: 2100, baseTime: 24000, sprite: { x: 0, y: 160, w: 148, h: 104 }, mru: 600, milestones: [6, 15, 30, 60, 120, 240, 420, 600] },
  { id: 6, name: "Hardware Export", baseCost: 1244160, baseRevenue: 15000, baseTime: 48000, sprite: { x: 158, y: 146, w: 131, h: 123 }, mru: 600, milestones: [6, 15, 30, 60, 120, 240, 420, 600] },
  { id: 7, name: "The Neon Den", baseCost: 14929920, baseRevenue: 90000, baseTime: 60000, sprite: { x: 300, y: 154, w: 126, h: 115 }, mru: 400, milestones: [4, 10, 20, 40, 80, 160, 280, 400] },
  { id: 8, name: "The Wash & Fold", baseCost: 179159040, baseRevenue: 540000, baseTime: 72000, sprite: { x: 444, y: 151, w: 113, h: 119 }, mru: 400, milestones: [4, 10, 20, 40, 80, 160, 280, 400] },
  { id: 9, name: "Pyramid Scheme", baseCost: 2149908480, baseRevenue: 3240000, baseTime: 90000, sprite: { x: 3, y: 288, w: 143, h: 126 }, mru: 400, milestones: [4, 10, 20, 40, 80, 160, 280, 400] },
  { id: 10, name: "Crypto Rug", baseCost: 25798901760, baseRevenue: 19440000, baseTime: 120000, sprite: { x: 160, y: 289, w: 122, h: 116 }, mru: 250, milestones: [2, 6, 12, 25, 50, 100, 175, 250] },
  { id: 11, name: "City Hall Lobby", baseCost: 309586821120, baseRevenue: 116640000, baseTime: 180000, sprite: { x: 300, y: 290, w: 124, h: 126 }, mru: 250, milestones: [2, 6, 12, 25, 50, 100, 175, 250] },
  { id: 12, name: "Shadow Government", baseCost: 3715041853440, baseRevenue: 700000000, baseTime: 300000, sprite: { x: 429, y: 286, w: 127, h: 105 }, mru: 250, milestones: [2, 6, 12, 25, 50, 100, 175, 250] },
];

// -----------------------------------------------------------------------------
// HELPER FUNCTIONS
// -----------------------------------------------------------------------------
const formatMoney = (amount: number): string => {
  if (amount < 1000) return `$${amount.toFixed(0)}`;

  // Find appropriate suffix
  let tier = 0;
  let scaled = amount;
  while (scaled >= 1000 && tier < CONSTANTS.SUFFIXES.length - 1) {
    scaled /= 1000;
    tier++;
  }

  return `$${scaled.toFixed(2)}${CONSTANTS.SUFFIXES[tier]}`;
};

// Get current title based on peak cash
const getCurrentTitle = (peakCash: number) => {
  let title = CONSTANTS.TITLES[0];
  for (const t of CONSTANTS.TITLES) {
    if (peakCash >= t.cashThreshold) title = t;
    else break;
  }
  return title;
};

const calculateCost = (baseCost: number, owned: number) => {
  return baseCost * Math.pow(CONSTANTS.MATH.COST_BASE_MULTIPLIER, owned);
};

// Calculate cumulative cost for buying N units starting at current owned
const calculateBulkCost = (baseCost: number, currentOwned: number, count: number) => {
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += calculateCost(baseCost, currentOwned + i);
  }
  return total;
};

// Get milestone info for a venture
const getMilestoneInfo = (owned: number, milestones: number[]) => {
  let milestonesReached = 0;
  let nextMilestone = milestones[0] || Infinity;

  for (let i = 0; i < milestones.length; i++) {
    if (owned >= milestones[i]) {
      milestonesReached = i + 1;
      nextMilestone = milestones[i + 1] || Infinity;
    } else {
      nextMilestone = milestones[i];
      break;
    }
  }

  return { milestonesReached, nextMilestone };
};

// Calculate effective time and revenue based on milestones
// Every milestone: 2x speed (time halves)
// Every 4th milestone: 2x revenue instead (time unchanged)
const getEffectiveStats = (baseRevenue: number, baseTime: number, owned: number, milestones: number[]) => {
  const { milestonesReached } = getMilestoneInfo(owned, milestones);

  let speedMultiplier = 1;
  let revenueMultiplier = 1;

  for (let i = 0; i < milestonesReached; i++) {
    if ((i + 1) % 4 === 0) {
      // Every 4th milestone: revenue boost
      revenueMultiplier *= 2;
    } else {
      // Other milestones: speed boost
      speedMultiplier *= 2;
    }
  }

  const effectiveTime = baseTime / speedMultiplier;
  const effectiveRevenue = baseRevenue * Math.max(1, owned) * revenueMultiplier;

  return { effectiveTime, effectiveRevenue, speedMultiplier, revenueMultiplier };
};

// Buy modifier types
type BuyModifier = 'x1' | 'x10' | 'x50' | 'xMax' | 'xNext';

// -----------------------------------------------------------------------------
// GAME COMPONENT
// -----------------------------------------------------------------------------
import { useEffect, useRef } from 'react';

const GameSandbox: FC = () => {
  // Core Game State
  const [cash, setCash] = useState(CONSTANTS.INITIAL_STATE.CASH);
  const [ventures, setVentures] = useState(
    VENTURE_DATA.map(v => ({ ...v, owned: 0, progress: 0, timer: 0 }))
  );

  // Heat & Jail State
  const [heat, setHeat] = useState(CONSTANTS.INITIAL_STATE.HEAT);
  const [peakCash, setPeakCash] = useState(CONSTANTS.INITIAL_STATE.PEAK_CASH);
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

  // Derived state
  const currentTitle = getCurrentTitle(peakCash);
  const revenuePerSecond = ventures.reduce(
    (acc, v) => acc + (v.timer > 0 ? (v.baseRevenue * v.owned) / (v.baseTime / 1000) : 0), 0
  );
  const jailTimeRemaining = jailEndTime ? Math.max(0, jailEndTime - Date.now()) : 0;

  // Helpers
  const canAfford = (cost: number) => cash >= cost;

  // Actions
  const buyVenture = (id: number) => {
    setVentures(prev => prev.map(v => {
      if (v.id !== id) return v;
      const cost = calculateCost(v.baseCost, v.owned);
      if (cash >= cost) {
        setCash(c => c - cost);
        // Increase heat on purchase
        setHeat(h => Math.min(1, h + CONSTANTS.HEAT.PER_PURCHASE));
        return { ...v, owned: v.owned + 1 };
      }
      return v;
    }));
  };

  const manualTrigger = (id: number) => {
    setVentures(prev => prev.map(v => {
      if (v.id !== id || v.timer > 0) return v;
      return { ...v, timer: 0.1 };
    }));
  };

  // Heat reduction (costs 60x revenue/s to reduce 10%)
  const reduceHeat = () => {
    const cost = revenuePerSecond * CONSTANTS.HEAT.REDUCTION_COST_MULT;
    if (cash >= cost && heat > 0) {
      setCash(c => c - cost);
      setHeat(h => Math.max(0, h - 0.1));
    }
  };

  // Bribe handler (costs 600x revenue/s, resets heat to 50%)
  const payBribe = () => {
    const bribeCost = revenuePerSecond * CONSTANTS.HEAT.BRIBE_COST_MULT;
    if (cash >= bribeCost) {
      setCash(c => c - bribeCost);
      setHeat(CONSTANTS.HEAT.BRIBE_HEAT_RESET);
      setShowCaughtModal(false);
    } else {
      // Can't afford bribe - go to jail
      sendToJail(1);
    }
  };

  // Decline bribe - pay fine or go to jail
  const declineBribe = () => {
    const fineCost = revenuePerSecond * CONSTANTS.HEAT.FINE_COST_MULT;
    if (cash >= fineCost) {
      setCash(c => c - fineCost);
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
  };

  // Caught check interval
  useEffect(() => {
    const checkInterval = setInterval(() => {
      if (isJailed || showCaughtModal) return;

      if (heat >= CONSTANTS.HEAT.CAUGHT_THRESHOLD) {
        const probability = (heat - CONSTANTS.HEAT.CAUGHT_THRESHOLD) * CONSTANTS.HEAT.CAUGHT_SENSITIVITY;
        if (Math.random() < probability) {
          setShowCaughtModal(true);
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

  // Game Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setVentures(prev => {
        let earned = 0;
        const nextVentures = prev.map(v => {
          let newTimer = v.timer;

          // MANUAL MODE: Only run if timer > 0 (triggered by click)
          if (newTimer > 0) {
            newTimer += CONSTANTS.MATH.TICK_RATE_MS;
            if (newTimer >= v.baseTime) {
              // Cycle Complete
              earned += v.baseRevenue * v.owned;
              newTimer = 0; // Reset to 0 (requires re-click)
            }
          }

          return { ...v, timer: newTimer, progress: Math.min(100, (newTimer / v.baseTime) * 100) };
        });

        if (earned > 0) {
          setCash(c => {
            const newCash = c + earned;
            // Track peak cash for title progression
            setPeakCash(peak => Math.max(peak, newCash));
            return newCash;
          });
        }
        return nextVentures;
      });
    }, CONSTANTS.MATH.TICK_RATE_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full flex justify-center" style={{ backgroundColor: '#0a0a12' }}>
      <div className="w-[400px] h-full flex flex-col font-sans relative" style={{ backgroundColor: CONSTANTS.THEME.BG }}>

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
                      backgroundSize: `${560 * scale}px ${480 * scale}px`,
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
              const { effectiveTime, effectiveRevenue } = getEffectiveStats(v.baseRevenue, v.baseTime, v.owned, v.milestones);

              // Calculate buy amounts based on modifier
              let buyCount = 1;
              if (buyModifier === 'x10') buyCount = 10;
              else if (buyModifier === 'x50') buyCount = 50;
              else if (buyModifier === 'xMax') {
                // Calculate max affordable
                let maxCount = 0;
                let testCost = 0;
                while (testCost + calculateCost(v.baseCost, v.owned + maxCount) <= cash) {
                  testCost += calculateCost(v.baseCost, v.owned + maxCount);
                  maxCount++;
                  if (maxCount > 1000) break; // Safety cap
                }
                buyCount = Math.max(1, maxCount);
              } else if (buyModifier === 'xNext') {
                buyCount = Math.max(1, nextMilestone - v.owned);
              }

              const bulkCost = calculateBulkCost(v.baseCost, v.owned, buyCount);
              const isAffordable = canAfford(bulkCost);

              // Calculate revenue increase from buying
              const { effectiveRevenue: futureRevenue } = getEffectiveStats(v.baseRevenue, v.baseTime, v.owned + buyCount, v.milestones);
              const revenueIncrease = futureRevenue - effectiveRevenue;

              // LOCKING LOGIC: Temporarily disabled for sprite inspection
              const isLocked = false; // index > 0 && ventures[index - 1].owned === 0;

              if (isLocked) {
                return (
                  <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl border border-white/10 opacity-40" style={{ backgroundColor: CONSTANTS.THEME.SURFACE }}>
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-white/10 text-xl">
                      🔒
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-gray-400">Locked</div>
                      <div className="text-[10px] text-gray-500 font-mono">Buy previous tier first</div>
                    </div>
                  </div>
                );
              }

              const isRunning = v.timer > 0;
              const progressPercent = v.progress;
              const timeRemaining = isRunning ? Math.ceil((effectiveTime * (100 - progressPercent)) / 100 / 1000) : Math.round(effectiveTime / 1000);
              const isFastCycle = effectiveTime < 100; // < 0.1s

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
                      onClick={() => manualTrigger(v.id)}
                      className="shrink-0 flex flex-col items-center active:scale-95 transition-transform"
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
                            <div
                              style={{
                                width: v.sprite.w * scale,
                                height: v.sprite.h * scale,
                                backgroundImage: 'url(/img/business-sprites.png)',
                                backgroundPosition: `-${v.sprite.x * scale}px -${v.sprite.y * scale}px`,
                                backgroundSize: `${560 * scale}px ${420 * scale}px`,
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
                        <div className="w-7 h-7 shrink-0 rounded flex items-center justify-center text-[11px]"
                          style={{ backgroundColor: 'rgba(255,255,255,0.1)', border: '1px dashed rgba(255,255,255,0.3)' }}>
                          👔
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
                            for (let i = 0; i < buyCount; i++) {
                              buyVenture(v.id);
                            }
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
                      <div className="h-full w-full animate-pulse"
                        style={{ background: `linear-gradient(90deg, ${CONSTANTS.THEME.SUCCESS}, ${CONSTANTS.THEME.ACCENT}, ${CONSTANTS.THEME.SUCCESS})` }} />
                    ) : (
                      <div
                        className="h-full transition-all duration-75"
                        style={{
                          width: `${progressPercent}%`,
                          background: progressPercent >= 100
                            ? `linear-gradient(90deg, ${CONSTANTS.THEME.SUCCESS}, #00ffcc)`
                            : `linear-gradient(90deg, ${CONSTANTS.THEME.PRIMARY}, #ffaa00)`
                        }}
                      />
                    )}
                    {/* Text overlay inside bar */}
                    <div className="absolute inset-0 flex justify-between items-center px-2">
                      <span className="text-[8px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                        {formatMoney(effectiveRevenue)}/cyc
                      </span>
                      <span className="text-[8px] font-mono text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                        {isFastCycle ? '⚡AUTO' : `⏱️${timeRemaining}s`}
                      </span>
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

            <div className="h-8 w-8 rounded-full flex items-center justify-center text-sm"
              style={{ backgroundColor: CONSTANTS.THEME.PRIMARY + '20', color: CONSTANTS.THEME.PRIMARY }}>⚙️</div>
            <div className="h-8 w-8 rounded-full flex items-center justify-center text-sm"
              style={{ backgroundColor: CONSTANTS.THEME.ACCENT + '20', color: CONSTANTS.THEME.ACCENT }}>🏆</div>
          </div>

        </div>

        {/* BOTTOM NAVIGATION BAR - BRIGHT */}
        <div className="shrink-0 h-14 flex items-center justify-around px-2 text-[9px] uppercase tracking-widest font-bold"
          style={{
            background: `linear-gradient(0deg, ${CONSTANTS.THEME.SURFACE} 0%, ${CONSTANTS.THEME.CARD} 100%)`,
            borderTop: '1px solid rgba(255,215,0,0.3)'
          }}>
          <div className="flex flex-col items-center gap-1" style={{ color: CONSTANTS.THEME.PRIMARY }}>
            <span className="text-lg">🏰</span>
            <span>Empire</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-white opacity-50">
            <span className="text-lg">🧤</span>
            <span>Upgrades</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-white opacity-50">
            <span className="text-lg">👔</span>
            <span>Staff</span>
          </div>
        </div>

        {/* AVATAR MODAL */}
        {activeModal === 'avatar' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setActiveModal(null)} className="text-xl">←</button>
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
                        backgroundSize: `${560 * scale}px ${480 * scale}px`,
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

        {/* SETTINGS MODAL */}
        {activeModal === 'settings' && (
          <div className="absolute inset-0 z-50 flex flex-col" style={{ backgroundColor: CONSTANTS.THEME.BG }}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <button onClick={() => setActiveModal(null)} className="text-xl">←</button>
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
              <button onClick={() => setActiveModal(null)} className="text-xl">←</button>
              <span className="font-bold" style={{ color: CONSTANTS.THEME.DANGER }}>🔥 Heat Level</span>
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
                {heat < 0.5 && <div className="text-green-400 font-bold">✅ SAFE ZONE</div>}
                {heat >= 0.5 && heat < 0.7 && <div className="text-yellow-400 font-bold">⚠️ CAUTION</div>}
                {heat >= 0.7 && <div className="text-red-400 font-bold">🚨 DANGER - Risk of arrest!</div>}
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
                  Cost: {formatMoney(revenuePerSecond * CONSTANTS.HEAT.REDUCTION_COST_MULT)} for -10% heat
                </div>
              </div>

              {/* Bribe Button */}
              <button
                onClick={() => { reduceHeat(); }}
                disabled={heat === 0 || cash < revenuePerSecond * CONSTANTS.HEAT.REDUCTION_COST_MULT}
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
              <button onClick={() => setActiveModal(null)} className="text-xl">←</button>
              <span className="font-bold" style={{ color: CONSTANTS.THEME.ACCENT }}>⭐ Prosperity Ranks</span>
              <div className="w-6"></div>
            </div>

            {/* Title List */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {CONSTANTS.TITLES.map((title, i) => {
                const isUnlocked = peakCash >= title.cashThreshold;
                const isCurrent = title.name === currentTitle.name;
                const nextThreshold = CONSTANTS.TITLES[i + 1]?.cashThreshold || Infinity;
                const progressToNext = isUnlocked && !isCurrent ? 100 :
                  isCurrent ? Math.min(100, ((peakCash - title.cashThreshold) / (nextThreshold - title.cashThreshold)) * 100) : 0;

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
                            backgroundImage: 'url(/img/prosperity-sprites.png)',
                            backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
                            backgroundSize: `${560 * scale}px ${480 * scale}px`,
                          }} />
                        ) : (
                          <span className="text-lg">🔒</span>
                        )}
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
                💰 Pay Bribe: {formatMoney(revenuePerSecond * CONSTANTS.HEAT.BRIBE_COST_MULT)}
                <div className="text-[10px] font-normal">Heat reduced to 50%, avoid jail</div>
              </button>

              {/* Decline Option */}
              <button onClick={declineBribe}
                className="w-full py-3 rounded-xl font-bold transition-all hover:scale-105"
                style={{ backgroundColor: CONSTANTS.THEME.CARD, border: `1px solid ${CONSTANTS.THEME.DANGER}` }}>
                🚫 Decline
                <div className="text-[10px] font-normal" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>
                  Fine: {formatMoney(revenuePerSecond * CONSTANTS.HEAT.FINE_COST_MULT)} + {currentTitle.jailMinutes}min jail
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
              {Math.floor(jailTimeRemaining / 60000)}:{String(Math.floor((jailTimeRemaining % 60000) / 1000)).padStart(2, '0')}
            </div>
            <div className="text-xs mt-2" style={{ color: CONSTANTS.THEME.TEXT_MUTED }}>Time Remaining</div>
          </div>
        )}

        {/* DEBUG PANEL */}
        {CONSTANTS.DEBUG.ENABLED && (
          <div className="absolute bottom-16 left-2 z-40 flex gap-1">
            <button
              onClick={() => { setIsJailed(true); setJailEndTime(Date.now() + 10000); }}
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

