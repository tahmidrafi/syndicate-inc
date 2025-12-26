# Syndicate Inc. - Detailed Design & Implementation Guide

## 1. Project Overview
**Syndicate Inc.** is an idle tycoon game where players grow a criminal empire from "Street Thug" to "Shadow Government". This guide details the implementation of the game mechanics within the existing **Next.js + Solana Scaffold**.

### Core Stack (Verified)
- **Framework:** Next.js 13 (React)
- **Styling:** Tailwind CSS + DaisyUI
- **State Management:** Zustand
- **Language:** TypeScript
- **Deployment:** Vercel (Ready)

---

## 2. Gameplay Mechanics & Math

### 2.1 The Venture Model
The game revolves around 12 tiers of Ventures. Each venture follows an exponential cost curve and linear revenue generation, boosted by multipliers.

**Data Structure (Interface):**
```typescript
interface Venture {
  id: number;
  name: string;
  baseCost: number;
  baseRevenue: number;
  baseTime: number; // in milliseconds
  count: number;    // Owned quantity
  managerHired: boolean;
  mult: number;     // Current multiplier specific to this venture
}
```

**Formulas:**
1.  **Cost:** $Cost = BaseCost \times (1.15)^{Count}$
2.  **Revenue/Cycle:** $Revenue = BaseRevenue \times Count \times Multipliers$
3.  **Cycle Time:** $Time = \frac{BaseTime}{SpeedMultipliers}$
    *   *Constraint:* If $Time < 100ms$, switch to **"Revenue Per Second"** mode to avoid UI flickering and performance hits.

### 2.2 Managers & Automation
- **Local Managers (Capos):**
    - **Trigger**: Buyable when player can afford it.
    - **Effect**: Auto-clicks the venture loop.
    - **Cost**: $10 \times Cost_{current}$.
- **Global Managers (Consiglieres):**
    - **Effect**: Global buffs (Speed x0.8, Revenue x5, Cost x0.9).
    - **Persistence**: These survive "Prestige" resets (optional design choice, usually they don't, but "Consiglieres" imply long-term value).

### 2.3 Prestige (Notoriety)
- **Currency**: Notoriety Points (NP).
- **Formula**: $NP = \sqrt{LifetimeEarnings / 1,000,000}$
- **Effect**: +1% Global Revenue per NP.
- **Reset Scope**: Resets `Ventures`, `Money`. Keeps `NP`, `Consiglieres`, `Achievements`.

---

## 3. Technical Implementation Plan

### 3.1 State Management (Zustand)
We will create a specific `useGameStore` to handle the ticker and game data.

**File:** `src/stores/useGameStore.tsx`
```typescript
import create from 'zustand';
import { persist } from 'zustand/middleware';

interface GameState {
  cash: number;
  lifetimeEarnings: number;
  ventures: Venture[];
  lastSaveTime: number;
  
  // Actions
  buyVenture: (id: number, amount: number) => void;
  hireManager: (id: number) => void;
  tick: (deltaTime: number) => void; // Main game loop logic
  reset: () => void;
}
```

### 3.2 The Game Loop (Ticker)
The `requestAnimationFrame` loop should be running in a high-level component (e.g., `views/home/index.tsx` or a dedicated `GameView`).

```typescript
// Hook usage
const tick = useGameStore(state => state.tick);

useEffect(() => {
  let lastTime = performance.now();
  let frameId: number;

  const loop = (time: number) => {
    const deltaTime = time - lastTime;
    lastTime = time;
    
    tick(deltaTime); // Update cash, progress bars
    frameId = requestAnimationFrame(loop);
  };
  
  frameId = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(frameId);
}, [tick]);
```

### 3.3 Large Number Handling
Standard JS `number` (float64) loses precision after $9 \times 10^{15}$. Tycoon games go way beyond ($10^{300}$).
- **Recommendation:** Use a library or specific formatting logic.
- **Formatting:** Write a `formatMoney` utility in `src/utils/format.ts` that handles `k, M, B, T, Qa...`.

### 3.4 UI Architecture
- **Layout:**
    - **Header:** Cash Display (Big font, centered), Net/Sec.
    - **Main Content:** List of `VentureRow` components.
    - **Sidebar/Tabs:** `Upgrades` | `Managers` | `Unlocks`.
- **Theme:**
    - Use DaisyUI `theme-change`? No, stick to "Mafia Gold" custom config in `tailwind.config.js`.
    - Colors: `#111111` (Bg), `#FFD700` (Accent/Gold).

---

## 4. Asset Requirements
- **Icons:** 12 icons for ventures (Food, Goods, Drugs, Guns...)
- **Manager Portraits:** Pixel art or stylized portraits.
- **Audio:** Loop bgm (Jazz/Noir), Cash register SFX.

---

## 5. Next Steps
1.  **Dependencies:** Install `decimal.js` (optional but recommended for strictly precise math) or stick to standard Math if < 1e15 is the goal for MVP.
2.  **ScaffoldStore:** Create `src/stores/useGameStore.tsx`.
3.  **Components:** Create `src/components/game/VentureRow.tsx`.
4.  **View:** accurate `src/views/home/index.tsx` to mount the game interface.
