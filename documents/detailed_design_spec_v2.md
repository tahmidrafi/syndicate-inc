# Syndicate Inc. - Master Design Specification (v2.0)

> **Status:** APPROVED FOR DEVELOPMENT
> **Theme:** Dark Mode Luxury / Noir
> **Target Platform:** Web (Desktop & Mobile Responsive)

---

## 1. Visual Identity & Theme
The current purple "Solana Next" scaffold will be completely replaced.

### 1.1 Color Palette
| Role | Hex Code | Visual Name | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | `#0a0a0a` | Deep Void | Main app background, not pure black. |
| **Surface** | `#171717` | Gunmetal | Cards, sidebars, modal backgrounds. |
| **Primary** | `#D4AF37` | Metallic Gold | Primary actions (Buy), Titles, Highlighting. |
| **Secondary** | `#C0C0C0` | Silver | Secondary actions, less important numbers. |
| **Danger** | `#ef4444` | Blood Red | "Sell", "Reset", Critical Alerts. |
| **Success** | `#22c55e` | Money Green | Cash flow indicators, positive % changes. |

### 1.2 Typography
*   **Headings:** *Playfair Display* (Google Font) - Elegant serif for "The Don's" feel.
*   **Body/Numbers:** *Inter* or *Roboto Mono* (Google Font) - Clean sans-serif for legibility of dense numbers.

---

## 2. Screen Layouts (Wireframes)

### 2.1 The Dashboard (Main View)
**Desktop Grid:** 3 Columns [ 250px | Flex | 300px ]
**Mobile:** Single Column Stack [ Header -> Ventures -> Footer ]

**A. Sidebar Left (The Books)**
*   **Role:** Empire Stats & Navigation
*   **Content:**
    *   **Net Worth:** `$420.50 M` (Large Gold Font)
    *   **Notoriety:** `★ 140` (Prestige Currency)
    *   **Navigation Menu:**
        *   [Dashboard] (Active)
        *   [Black Market] (Upgrades)
        *   [The Family] (Managers)
        *   [Settings]

**B. Center Stage (The Rackets)**
*   **Role:** Core Gameplay Loop
*   **Content:** Scrollable list of Venture Rows.
    *   **Row Layout:**
        ```
        [ Icon ]  [ Name & Lvl ]      [ Progress Bar ]      [ BUY Button ]
        (Img)     "Protection Racket" [==================]  "Buy 1 ($840)"
                  "Lvl: 42"           (Animates 0->100%)    "Rev: $12/s"
        ```

**C. Sidebar Right (Activity Log)**
*   **Role:** Context & Notifications
*   **Content:**
    *   *Ticker:* "The cops raided a rival gang..." (Flavor text)
    *   *Recent history:* "Bought 10x Expired Food"

### 2.2 The Black Market (Upgrades Modal)
*   **Layout:** Grid of Cards (3 per row).
*   **Card Design:**
    *   **Header:** Upgrade Icon + Name (e.g., "Brass Knuckles").
    *   **Body:** "Increases Protection Racket revenue by 300%."
    *   **Price:** "$50,000" (Red if poor, Green if affordable).
    *   **Status:** "LOCKED" (Gray) / "BUY" (Gold) / "OWNED" (Stamped).

---

## 3. Detailed Mechanics & Math

### 3.1 The "1.15" Cost Curve
$$Cost_{next} = BaseCost \times 1.15^{Owned}$$
**Example (Tier 1: Expired Food, Base: $4):**
*   Owned 0 -> Buy 1st: $4
*   Owned 10 -> Buy 11th: $4 \times 1.15^{10} \approx $16.18
*   Owned 100 -> Buy 101st: $4 \times 1.15^{100} \approx $4,700,000 ($4.7M)

### 3.2 Revenue Production
$$Production/Sec = \frac{BaseRev \times Count \times Multipliers}{CycleTime_{seconds}}$$
*   **Note:** If $CycleTime > 0$, the UI shows a progress bar. If $CycleTime = 0$ (instant), we switch to "Flow Mode" and just stream cash.

### 3.3 Prestige Math (Notoriety)
*   **Formula:** $NP = \lfloor \sqrt{LifetimeCash / 1,000,000} \rfloor - CurrentNP$
*   **Meaning:** You need to earn $1M total to get your first Notoriety Point. $4M for the second (total 2), $9M for the third (total 3).
*   **Diminishing Returns:** It gets harder to earn the next point, encouraging you to reset when progress stalls.

---

## 4. Content Bible: The First 6 Tiers & Upgrades

### Tier 1: Expired Food
*   **Base Cost:** $4 | **Base Rev:** $1 | **Time:** 1s
*   **Manager:** "The Driver" ($500)
*   **Upgrades:**
    1.  **"New Expiration Labels"** ($250) -> x3 Profit. "Sticky and misleading."
    2.  **"School Lunch Contract"** ($5,000) -> x4 Profit. "They won't notice."
    3.  **"Dumpster Diving Team"** ($50,000) -> x2 Speed. "Fresh from the bin."

### Tier 2: Replica Goods
*   **Base Cost:** $60 | **Base Rev:** $20 | **Time:** 3s
*   **Manager:** "The Hawker" ($1,500)
*   **Upgrades:**
    1.  **"Better Glue"** ($3,000) -> x3 Profit. "It holds... mostly."
    2.  **"Fake Certificates"** ($12,000) -> x3 Profit. "Genuine Italian leather."
    3.  **"Canal Street Stall"** ($150,000) -> x5 Profit. "Prime location."

### Tier 3: The Green Room
*   **Base Cost:** $720 | **Base Rev:** $90 | **Time:** 6s
*   **Manager:** "The Dealer" ($15,000)
*   **Upgrades:**
    1.  **"UV Lights"** ($50,000) -> x3 Profit. "Grow faster."
    2.  **"Hydroponics System"** ($200,000) -> x3 Profit. "Water cooled."
    3.  **"Discreet Packaging"** ($1M) -> x4 Profit. "Pizza delivery style."

### Tier 4: Protection Racket
*   **Base Cost:** $8,640 | **Base Rev:** $430 | **Time:** 12s
*   **Manager:** "The Enforcer" ($100,000)
*   **Upgrades:**
    1.  **"Baseball Bats"** ($250,000) -> x3 Profit. "Wooden persuasion."
    2.  **"Local Police Bribe"** ($1M) -> x3 Profit. "Look the other way."
    3.  **"Insurance Policy"** ($5M) -> x2 Speed. "Faster collections."

### Tier 5: The Snowline
*   **Base Cost:** $103k | **Base Rev:** $2,100 | **Time:** 24s
*   **Manager:** "The Capo" ($1.5M)
*   **Upgrades:**
    1.  **"Cutting Agents"** ($5M) -> x3 Profit. "Stretch the product."
    2.  **"Fast Boats"** ($25M) -> x3 Profit. "Import logistics."
    3.  **"Private Airstrip"** ($100M) -> x5 Profit. "Flying high."

### Tier 6: Hardware Export
*   **Base Cost:** $1.2M | **Base Rev:** $15k | **Time:** 48s
*   **Manager:** "The Smuggler" ($15M)
*   **Upgrades:**
    1.  **"Shipping Containers"** ($50M) -> x3 Profit. "Lost at sea."
    2.  **"Customs Override"** ($250M) -> x3 Profit. "Green lane."
    3.  **"Conflict Zone Demand"** ($1B) -> x5 Profit. "Selling to both sides."

*(Tiers 7-12 follow the same structure but with astronomical numbers)*

---

## 5. Technical Requirements (Next.js Specifics)
1.  **Font Loading:** Use `next/font` to load 'Playfair Display' and 'Inter' efficiently.
2.  **State Persistence:** Zustand `persist` middleware must blacklist "transient" UI states (like modal open/close) but whitelist `ventures` and `wallet`.
3.  **Number Formatting:** Add `Intl.NumberFormat` for currency, and a custom `formatCompact` for "1.2B", "5.4T".
