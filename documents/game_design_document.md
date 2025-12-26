# Game Design Document: Syndicate Inc.

## 1. Executive Summary
**Syndicate Inc.** is an idle mining/tycoon game. The player starts as a "Street Thug" and scales their empire to become the "Shadow Government." The game requires handling astronomical numbers ("Gazzillions") through exponential scaling and a tiered hierarchy of management and boosters.

---

## 2. Venture Data Table (The 12 Tiers)

| Tier | Venture Name | Base Cost ($C_b$) | Base Revenue ($R_b$) | Base Time ($T_b$) | Local Manager |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Expired Food | $4 | $1 | 1s | The Driver |
| 2 | Replica Goods | $60 | $20 | 3s | The Hawker |
| 3 | The Green Room | $720 | $90 | 6s | The Dealer |
| 4 | Protection Racket | $8,640 | $432 | 12s | The Enforcer |
| 5 | The Snowline | $103,680 | $2,100 | 24s | The Capo |
| 6 | Hardware Export | $1,244,160 | $15,000 | 48s | The Smuggler |
| 7 | The Neon Den | $14,929,920 | $110,000 | 96s | The Pit Boss |
| 8 | The Wash & Fold | $179,159,040 | $850,000 | 192s | The Accountant |
| 9 | Pyramid Scheme | $2,149,908,480 | $7,000,000 | 384s | The Mentor |
| 10 | Ponzi Fund | $25,798,901,760 | $60,000,000 | 768s | The Broker |
| 11 | City Hall Lobby | $309,586,821,120 | $500,000,000 | 1,536s | The Senator |
| 12 | Shadow Government | $3,715,041,853,440 | $4,500,000,000 | 3,072s | The Puppeteer |

---

## 3. Mathematical Engine (Core Logic)

### A. Purchase Cost Formula
$$Cost = BaseCost \times (1.15)^{Owned}$$
*Where "Owned" is the current count before the purchase.*

### B. Cycle Time Formula (Speed)
$$CurrentTime = \frac{T_b}{1 + (0.05 \times Units)} \times 0.5^{S} \times C_b$$
* **$T_b$**: Base Cycle Time.
* **$S$**: Number of Speed Milestones reached (at 100 and 1000 units).
* **$C_b$**: Global Speed Boosters (e.g., The Corrupt Judge).
* **UI Rule:** If `CurrentTime < 0.1s`, stop the progress bar and switch to per-second income.

### C. Total Revenue Formula
$$Revenue = (R_b \times Units) \times 2^{M} \times (1 + (N \times 0.01)) \times B$$
* **$R_b$**: Base Revenue.
* **$M$**: Total Revenue Milestones reached (10, 25, 50, 100, 200, 400, 800, 1000).
* **$N$**: Notoriety Points (Prestige).
* **$B$**: Active Global Boosters (Consiglieres or Operations).

---

## 4. Hierarchy & Milestones

### Milestone Stops
* **Revenue Boost (x2):** 10, 25, 50, 100, 200, 400, 800, 1000 units.
* **Speed Boost (x2 faster):** 100 and 1000 units.

### Management Structure
1. **Local Managers (Capos):** One unique hire per venture. Enables **Automation Only**.
   * Cost: $10 \times$ current unit cost of that venture.
2. **Global Consiglieres (Boosters):** Permanent global upgrades (No reset on Prestige).
   * **The Underworld Lawyer:** ($500M) -10% Cost for all venture upgrades.
   * **The Tech Architect:** ($50B) 5x Revenue for Tiers 9, 10, and 11.
   * **The Corrupt Judge:** ($1T) -20% Cycle Time for all ventures.

---

## 5. Prestige: The Notoriety Reset
When the player resets their empire, they gain Notoriety Points based on **Lifetime Earnings**.
$$Notoriety = \sqrt{\frac{LifetimeEarnings}{1,000,000}}$$
* **Effect:** Each point provides a permanent **+1% Revenue Multiplier** across all ventures in the next run.

---

## 6. Technical Specifications
* **Architecture:** Single-file `index.html` (HTML5, CSS3, Vanilla JS).
* **Number Handling:** Implement a suffix system: `K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc, Un, Du, Tr`.
* **State Management:** Single object `gameState` synced to `localStorage`.
* **Engine:** `requestAnimationFrame` for a smooth 60fps tick rate to update UI and progress bars.
* **Theme:** "Mafia Gold" (`#FFD700`) on Charcoal Black (`#111111`).