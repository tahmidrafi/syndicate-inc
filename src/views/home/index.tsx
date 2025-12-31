// Next, React
import { FC, useState } from 'react';
import pkg from '../../../package.json';
import Decimal from 'break_infinity.js';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

// Module imports for development - will be inlined for contest submission
import { VENTURE_DATA } from './data/ventures';
import { UPGRADE_DATA, UPGRADE_SEQUENCE } from './data/upgrades';
import { STAFF_DATA } from './data/staff';
import { GLOBAL_MILESTONES } from './data/globalMilestones';
import { CONSTANTS } from './constants';
import { LoadingScreen } from './LoadingScreen';
import {
  ensureDecimal,
  formatMoney,
  getCurrentTitle,
  calculateCost,
  calculateBulkCost,
  getMilestoneInfo,
  getSelfRevenueMultiplier,
  getEffectiveStats,
  getUpgradeMultipliers,
  getHeatMultiplier,
  BuyModifier,
} from './helpers';
import { initAudio, playBGM, playSFX, setBGMMuted, setSFXMuted, setMasterVolume, isBGMMuted, isSFXMuted, getMasterVolume } from './audioManager';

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
import { useEffect, useRef } from 'react';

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

            <div className="h-8 w-8 rounded-full flex items-center justify-center text-sm"
              style={{ backgroundColor: CONSTANTS.THEME.PRIMARY + '20', color: CONSTANTS.THEME.PRIMARY }}>⚙️</div>
            <div className="h-8 w-8 rounded-full flex items-center justify-center text-sm"
              style={{ backgroundColor: CONSTANTS.THEME.ACCENT + '20', color: CONSTANTS.THEME.ACCENT }}>🏆</div>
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