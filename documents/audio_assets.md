# Syndicate Inc. - Audio Asset List

## 🎵 Background Music (BGM) - AI Generation Prompts

### bgm_main - Main Theme
**Duration:** 2-3 minutes, seamless loop  
**AI Prompt:**
```
Smooth neo-noir jazz instrumental, crime syndicate video game background music. 
Medium tempo 85-95 BPM. Sultry saxophone lead over deep walking bass line. 
Brushed drums with subtle hi-hat. Occasional muted trumpet accents. 
Dark but sophisticated mood, like a 1970s mafia movie meets modern lounge. 
Cinematic, atmospheric, slightly mysterious. Seamless loop. No vocals.
```

**Alternative Prompt (Suno/Udio style):**
```
[Genre: Jazz, Noir, Cinematic]
[Mood: Mysterious, Confident, Sophisticated]
[Instruments: Saxophone, Upright Bass, Brushed Drums, Piano, Muted Trumpet]
[Tempo: 90 BPM]
[Style: Crime movie soundtrack, Ocean's Eleven vibes, lounge jazz]
Instrumental only, seamless loop, video game background music
```

---

### bgm_danger - Heat Warning Theme
**Duration:** 30-60 seconds, seamless loop  
**AI Prompt:**
```
Tense electronic thriller music, urgent and pulsing. 
Tempo 110-120 BPM. Deep synthesizer bass with rhythmic pulsing. 
Distorted synth stabs. Subtle police radio chatter texture. 
Building tension, like being chased or under surveillance. 
Dark, paranoid, high-stakes atmosphere. Seamless loop. No vocals.
```

**Alternative Prompt:**
```
[Genre: Electronic, Thriller, Synthwave]
[Mood: Tense, Urgent, Paranoid]
[Instruments: Synth Bass, Pulsing Pads, Distorted Stabs, Hi-hats]
[Tempo: 115 BPM]
[Style: Hotline Miami meets heist movie chase scene]
Instrumental only, seamless loop, video game danger music
```

---

### bgm_jail - Prison Theme
**Duration:** 1 minute, seamless loop  
**AI Prompt:**
```
Somber ambient music, slow and melancholic. 
Tempo 60-70 BPM. Sparse piano chords with long reverb. 
Low droning synth pads. Distant echoing sounds like empty hallways. 
Feeling of isolation, regret, and waiting. Cold and sterile atmosphere.
Subtle industrial textures. Seamless loop. No vocals.
```

**Alternative Prompt:**
```
[Genre: Ambient, Dark, Industrial]
[Mood: Somber, Isolated, Regretful]
[Instruments: Sparse Piano, Drone Pads, Reverb, Industrial Textures]
[Tempo: 65 BPM]
[Style: Prison documentary, isolation, time passing slowly]
Instrumental only, seamless loop, video game ambient music
```

---

### bgm_success - Victory Fanfare
**Duration:** 5-10 seconds, one-shot (no loop)  
**AI Prompt:**
```
Short triumphant fanfare, celebratory and powerful. 
Bright brass section with triumphant horns. 
Quick ascending melody resolving in a major chord. 
Casino jackpot winning feeling. Confident and wealthy. 
Short jingle, not a full song. No vocals.
```

**Alternative Prompt:**
```
[Genre: Fanfare, Cinematic, Victory]
[Mood: Triumphant, Celebratory, Powerful]
[Instruments: Brass, Horns, Timpani, Strings]
[Duration: 8 seconds]
[Style: Casino jackpot win, achievement unlocked, level up celebration]
Instrumental only, one-shot jingle, video game victory sound
```

---

## 🔊 Sound Effects (SFX) - Free Audio Site Search Keywords

### Recommended Free Audio Sites:
- **Freesound.org** - Large community library, CC licenses
- **Pixabay.com/sound-effects** - Free commercial use
- **Mixkit.co** - High quality, free for games
- **Zapsplat.com** - Large library, free tier available
- **Soundsnap.com** - Professional quality (limited free)

---

### Core Interactions

| SFX ID | Search Keywords | Notes |
|--------|-----------------|-------|
| sfx_click | `button click`, `ui tap`, `soft click`, `menu select` | Look for subtle, satisfying clicks |
| sfx_buy | `cash register`, `cha-ching`, `money transaction`, `purchase sound` | Classic register sound |
| sfx_collect | `coins collect`, `coin pile`, `money pickup`, `gold coins` | Gentle coin jingle |
| sfx_upgrade | `power up`, `level up chime`, `upgrade sound`, `ability unlock` | Positive confirmation |
| sfx_staff_hire | `hire sound`, `handshake`, `contract sign`, `person join` | Professional confirmation |

### Progress & Milestones

| SFX ID | Search Keywords | Notes |
|--------|-----------------|-------|
| sfx_milestone | `achievement unlock`, `trophy`, `milestone reached`, `success fanfare` | Short celebration |
| sfx_level_up | `rank up`, `promotion`, `level up rpg`, `prestige sound` | Grander than milestone |
| sfx_venture_unlock | `unlock sound`, `door unlock`, `new area`, `opportunity` | Discovery feeling |

### Money Sounds

| SFX ID | Search Keywords | Notes |
|--------|-----------------|-------|
| sfx_money_small | `small coins`, `coin drop`, `penny`, `light coins` | Subtle, small amount |
| sfx_money_medium | `cash shuffle`, `bills counting`, `money stack` | Medium reward |
| sfx_money_large | `jackpot`, `money rain`, `big win`, `casino win` | Big celebration |

### Heat & Law

| SFX ID | Search Keywords | Notes |
|--------|-----------------|-------|
| sfx_heat_rise | `warning beep`, `alert blip`, `caution sound`, `tension rise` | Subtle warning |
| sfx_heat_max | `alarm`, `siren short`, `danger alert`, `critical warning` | Urgent, attention-grabbing |
| sfx_bribe_offer | `phone ring noir`, `knock door`, `incoming call`, `attention` | Something approaching |
| sfx_bribe_paid | `briefcase close`, `deal done`, `envelope`, `secret payment` | Discreet transaction |
| sfx_jail | `jail cell`, `prison door`, `bars slam`, `arrested` | Heavy metal, final |
| sfx_jail_release | `freedom`, `door open`, `release`, `escape` | Relief, opening |

### Negative Feedback

| SFX ID | Search Keywords | Notes |
|--------|-----------------|-------|
| sfx_error | `error buzz`, `denied`, `wrong sound`, `cannot afford` | Short negative feedback |
| sfx_decline | `reject`, `refuse`, `tension hit`, `negative response` | Tense rejection |

---

## 📁 File Structure
```
public/
  audio/
    bgm/
      main.mp3
      danger.mp3
      jail.mp3
      success.mp3
    sfx/
      ui/
        click.mp3
        error.mp3
      money/
        buy.mp3
        collect.mp3
        small.mp3
        medium.mp3
        large.mp3
      progress/
        milestone.mp3
        upgrade.mp3
        staff.mp3
        unlock.mp3
        levelup.mp3
      heat/
        rise.mp3
        max.mp3
        bribe.mp3
        paid.mp3
        jail.mp3
        release.mp3
```

---

## 🎛️ Technical Requirements

- **Format:** MP3 (compatibility) + OGG (web optimal)
- **Sample Rate:** 44.1kHz
- **Bit Rate:** 128-192 kbps for BGM, 96 kbps for SFX
- **Normalization:** -3dB peak
- **Loops:** Seamless loop points for all BGM

---

## 📋 Priority List (MVP)

### Must Have (Phase 1)
1. `bgm_main` - Core background music
2. `sfx_click` - UI feedback
3. `sfx_buy` - Purchase confirmation
4. `sfx_collect` - Money collection
5. `sfx_milestone` - Achievement feedback
6. `sfx_error` - Negative feedback

### Nice to Have (Phase 2)
7. `bgm_danger` - Heat tension
8. `sfx_heat_max` - Heat warning
9. `sfx_bribe_offer` - Fed event
10. `sfx_jail` - Arrest consequence
11. `sfx_upgrade` - Upgrade feedback
12. `sfx_staff_hire` - Staff feedback

### Polish (Phase 3)
13. `bgm_jail` - Jail ambience
14. `bgm_success` - Victory fanfare
15. All remaining SFX
16. Ambient layers

---

## 🎨 Audio Style Guide

**Genre:** Neo-noir, jazzy crime thriller
**Mood:** Confident, slightly dangerous, stylish
**References:** 
- GTA Vice City radio vibes
- Ocean's Eleven soundtrack
- Hotline Miami (for tension moments)
- Casino Royale poker scenes

**Instruments:**
- Smooth saxophone
- Deep bass lines
- Subtle electronic beats
- Piano accents
- Occasional brass stabs

