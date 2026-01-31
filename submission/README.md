# 💰 Syndicate Inc.

A crime-themed idle/clicker game built with React and TypeScript for the Scrolly Game Jam.

🎮 **[Play the Demo](https://syndicate-inc.netlify.app)**

---

## 🎮 Game Overview

**Syndicate Inc.** is an addictive idle game where you build a criminal empire from the ground up. Start with selling expired food on the street and work your way up to running a shadow government. Manage your ventures, hire staff, unlock upgrades, and navigate the heat from law enforcement—all while watching your cash multiply exponentially.

Inspired by classic idle games like *Adventure Capitalist*, with a dark, noir-themed twist.

---

## 🎯 Goal

Build the ultimate criminal empire! Purchase ventures, hire staff to automate them, unlock powerful upgrades, and reach the highest possible cash tier. But beware—the more you operate, the more heat you attract from the authorities.

---

## 🕹️ Game Mechanics

### Core Gameplay Loop
1. **Buy Ventures** - Invest cash to purchase income-generating businesses
2. **Collect Revenue** - Tap ventures to collect earnings (or let staff auto-collect)
3. **Upgrade & Expand** - Use profits to buy more ventures, upgrades, and staff
4. **Manage Heat** - Balance aggressive expansion with law enforcement attention

### 12 Unique Ventures (Businesses)

| Tier | Venture | Description |
|------|---------|-------------|
| 1 | Expired Food | Street-level hustle |
| 2 | Replica Goods | Fake merchandise |
| 3 | The Green Room | Growing operations |
| 4 | Protection Racket | "Insurance" collections |
| 5 | The Snowline | Import logistics |
| 6 | Hardware Export | Arms dealing |
| 7 | The Neon Den | Underground casino |
| 8 | The Wash & Fold | Money laundering |
| 9 | Pyramid Scheme | Multi-level marketing |
| 10 | Crypto Rug | Digital exit scams |
| 11 | City Hall Lobby | Political corruption |
| 12 | Shadow Government | Ultimate control |

### Controls
- **Tap Venture Card** - Start production cycle / Collect revenue
- **Buy Modifier (Top Right)** - Toggle between x1, x10, x50, MAX, NEXT
- **Bottom Navigation** - Switch between Empire, Staff, and Upgrades screens
- **Save Button** - Manually save progress (auto-saves every 30 seconds)

### Milestone System
Each venture has **50+ milestones** that provide multipliers:
- **Speed Milestones** - Reduce production time
- **Revenue Milestones** - Increase earnings
- **Cross-Venture Bonuses** - Some milestones boost other businesses

### Global Milestones
When ALL ventures reach a threshold (e.g., 25 each), global bonuses apply to your entire empire!

### Staff System
- **12 Staff Members** - One for each venture
- Staff **automate** ventures (no tapping required)
- Each has a unique name, title, and portrait
- Example: *Mickey "One-Eye" Russo - Street Thug*

### 82 Upgrades
- **Venture-Specific** - Boost individual businesses
- **Global Upgrades** - Affect all ventures
- Unlock in sequence as you progress
- Flavor text adds personality: *"Bribing the loading bar..."*

### Heat System (Risk Management)
- **Heat increases** with every purchase and over time
- **Danger Zone** at 70%+ heat triggers warnings
- **Getting Caught** - Pay a fine or go to jail
- **Bribe Option** - Reduce heat for a price
- **Jail Time** - Ventures pause, timer based on your rank

### Title Progression
Your rank rises with peak cash achieved:
- Street Rat → Errand Boy → Associate → Made Man → Capo → Underboss → Consigliere → Don → Godfather → Phantom King → Shadow Sovereign → The All-Father

---

## 💡 Playing Tips

1. **Focus on Expired Food First** - It's cheap and fast, perfect for early game
2. **Hire Staff ASAP** - Automation is key to idle income
3. **Buy in Bulk** - Use x10 or MAX to hit milestones faster
4. **Watch for Notification Dots** - Red dots indicate affordable upgrades/staff
5. **Manage Your Heat** - Don't let it get too high before you can afford bribes
6. **Milestone Thresholds** - Plan purchases around 25, 50, 100, 200, etc.
7. **Global Milestones** - Balance venture levels for massive global bonuses

---

## 🚀 How to Run

### Prerequisites
- Node.js 18+
- npm or yarn

### File Structure

#### Assets

Copy `public/` folder items into the `public/` folder:

```
public/
├── audio/
│   ├── bgm/
│   │   ├── danger.mp3      # High-heat background music
│   │   ├── jail.mp3        # In-jail theme
│   │   ├── main.mp3        # Normal gameplay BGM
│   │   └── success.mp3     # Victory fanfare
│   └── sfx/
│       ├── heat/           # Bribe, jail, release sounds
│       ├── money/          # Buy, collect, cash sounds
│       ├── progress/       # Milestone, upgrade, staff sounds
│       └── ui/             # Click, error sounds
│
└── img/
    ├── avatar-sprites.png      # 12 player avatar options
    ├── business-sprites.png    # 12 venture icons
    ├── loading-bg.png          # Loading screen background
    ├── logo.png                # Game logo
    ├── nav-sprites.png         # Bottom navigation icons
    ├── rank-sprites.png        # Title/rank icons
    ├── staff-sprites.png       # 12 staff portraits
    ├── status-sprites.png      # Heat, warning, jail icons
    └── ui-sprites.png          # UI controls (back, close, lock, save, etc.)
```

#### CSS

Copy `globals.css` to:

```
src/
└── styles/
    └── globals.css     # Tailwind + custom animations
```

#### Main Game Code

Copy `index.tsx` to:

```
src/
└── views/
    └── home/
        └── index.tsx   # Complete game (~3000 lines)
```

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
# Build for production (static export)
npm run build

# Output is in the /out folder
```

---

## 🏗️ Technical Implementation

### Stack
- **Framework**: Next.js 13 with React 18
- **Math Engine**: break_infinity.js (handles 10^308+ numbers)
- **Styling**: Tailwind CSS + DaisyUI
- **Audio**: HTML5 Web Audio API with crossfade BGM
- **Language**: TypeScript
- **State**: localStorage for save/load persistence

### Architecture

The game is implemented as a single React component containing:

1. **Type Definitions** - Interfaces for Ventures, Staff, Upgrades, Milestones
2. **Constants** - Theme, math tuning, sprite coordinates
3. **Data Files** - All 12 ventures, 12 staff, 82 upgrades, 50+ global milestones
4. **Helper Functions** - Money formatting, cost calculations, milestone logic
5. **Audio Manager** - Singleton for BGM crossfade and SFX
6. **Loading Screen** - Asset preloader with progress bar
7. **Game Component** - Main game loop and UI

### Key Technical Features

| Feature | Implementation |
|---------|---------------|
| Big Numbers | break_infinity.js Decimal class for values up to 10^308 |
| Sprite Rendering | Atlas-based sprite sheets with dynamic scaling |
| Save System | JSON serialization to localStorage, auto-save every 30s |
| Audio Crossfade | 4-track BGM system (main → danger → jail → success) |
| Heat Mechanics | Probability-based arrest checks with bribe/jail options |
| Milestone Engine | Cross-venture targeting with per-milestone multipliers |
| Offline Progress | Coming soon - earns while away |

### Performance Optimizations
- 50ms game tick (not every frame) for calculations
- Constants declared outside component (no re-allocation)
- Audio cleanup on unmount
- Conditional rendering for modals/overlays
- Sprite atlases reduce HTTP requests

---

## 🎨 Design Decisions

### Single-File Architecture
The entire game logic is in one file (`index.tsx`) as required by the game jam format. Modular development files were merged for submission.

### Noir Visual Theme
- Dark purple/blue backgrounds (#1a1a2e, #16213e)
- Gold (#FFD700) and Neon Green (#00FF88) accents
- Glassmorphism effects on cards
- Animated shimmer on active ventures

### Audio Design
- **4 BGM Tracks** - Mood-based crossfading
- **19 SFX** - Immediate feedback for all actions
- **Mute Toggles** - Separate BGM and SFX controls

### Math Balancing
- Cost multipliers range from 1.05 (cheap) to 1.15 (expensive)
- Revenue scales with owned count × milestone multipliers
- Heat accumulates per purchase and passively over time
- Jail time scales with player rank (10 min → 24 hours)

---

## ✨ Game Highlights

- 💰 **Deep Idle Mechanics** - 12 ventures, 82 upgrades, 50+ milestones each
- 🎭 **Immersive Theme** - Full crime syndicate fantasy
- 📈 **Big Number Satisfaction** - Watch cash grow from $5 to $10^60+
- 🔊 **Rich Audio** - Dynamic BGM and satisfying SFX
- 💾 **Persistent Progress** - Auto-save to localStorage
- 📱 **Mobile-First Design** - Optimized for portrait phone screens
- ⚡ **Smooth Performance** - Efficient React + tick-based updates
- 🎨 **Polished UI** - Custom sprites, animations, and visual feedback

---

## 🏆 Credits

Built for the **Scrolly Game Jam** by the Syndicate Development Team.

**Assets:**
- Custom sprite sheets (AI-generated, hand-curated)
- Original audio tracks
- break_infinity.js for big number math

---

## 📄 License

This project was created for a game jam submission.

---

*Build your empire. Bribe the cops. Become the All-Father.* 💰🔫
