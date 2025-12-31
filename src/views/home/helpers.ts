// ═══ HELPERS START ═══
import Decimal from 'break_infinity.js';
import { CONSTANTS } from './constants';
import { Milestone } from './types';
import { UPGRADE_DATA } from './data/upgrades';
import { GLOBAL_MILESTONES } from './data/globalMilestones';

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
