# Bangle.js Creative App Ideas

## Bangle.js 2 Capabilities (No External Hardware)

| Sensor | What You Can Do |
|--------|-----------------|
| Accelerometer | Motion, tilt, shake, steps, gestures, sleep detection |
| Magnetometer | Compass heading, metal detection |
| Barometer | Altitude, weather prediction, floor counting |
| GPS | Location, speed, distance, geo-fencing |
| PPG (Heart Rate) | BPM, HRV, stress, sleep phases, fitness |
| Touch Screen | Swipes, taps, drawing, virtual controls |
| Button | Quick actions, timing |
| Vibration | Haptic feedback, alerts, morse code |
| BLE | Connect to phones, ESP32, other watches |

---

## Standalone App Ideas (No External Hardware)

### Gaming & Fun

**1. Tilt Labyrinth**
```
Roll a ball through a maze by tilting your wrist.
Accelerometer controls ball physics.
Multiple levels, increasing difficulty.
```

**2. Rhythm Drummer**
```
Air drum! Swing arm down = hit drum.
Different arm angles = different drums.
Play along to metronome or just jam.
Shows visual drum hits on screen.
```

**3. Reaction Ninja**
```
Random buzzes at random intervals.
Tap screen as fast as possible.
Tracks reaction time, shows improvement.
"Ninja rank" based on speed.
```

**4. GPS Art Walker**
```
Plan a shape (heart, star, smiley).
Walk the path IRL, watch guides you.
Save your GPS art, share coordinates.
```

**5. Shake Dice / Magic 8-Ball**
```
Shake watch for random outcome.
Dice mode: 1-6, D20, multiple dice
8-Ball mode: "Ask a question, shake for answer"
Fun animations and haptic feedback.
```

### Health & Wellness

**6. Breathing Coach**
```
Visual breath pacer (circle expands/contracts).
Syncs with your actual HR.
Guides you to HR coherence (HRV optimization).
Tracks sessions, shows improvement.
```

**7. Posture Guardian**
```
Learns your "good posture" wrist angle.
Gentle buzz when slouching detected.
Hourly posture score.
"Stand up" reminders based on stillness.
```

**8. Stress Radar**
```
Continuous HRV monitoring.
Shows stress level 1-10 throughout day.
Correlates with calendar events.
"Your meeting at 2pm spiked stress to 8"
```

**9. Sleep Phase Alarm**
```
Set wake window (e.g., 6:30-7:00).
Detects light sleep via movement.
Wakes you at optimal moment.
Shows sleep quality score.
```

**10. Micro-Workout Prompts**
```
Random prompts: "10 squats NOW"
Accelerometer verifies you did them.
Gamified: streaks, XP, levels.
Surprisingly effective for daily movement.
```

### Utility & Productivity

**11. Weather Oracle**
```
Uses barometer trend (rising/falling pressure).
Predicts weather changes hours ahead.
"Storm approaching" alerts.
More accurate than phone for local weather.
```

**12. Altitude Adventurer**
```
Real-time altitude + total climb.
"Floors climbed" counter.
Altitude sickness warnings (rapid ascent).
Summit log: save peak altitudes.
```

**13. Compass Quest**
```
Create treasure hunts with waypoints.
Arrow points to next checkpoint.
Distance countdown.
Great for kids or geocaching.
```

**14. Pomodoro HRM**
```
25min focus / 5min break timer.
ALSO tracks HR during focus sessions.
"Your focus deepened at minute 18"
Correlates HR stability with productivity.
```

**15. Decision Roulette**
```
Add options: "Pizza", "Sushi", "Salad"
Shake to spin the wheel.
Haptic "tick tick tick... BUZZ" as it lands.
Saves frequent decisions.
```

### Social & Quirky

**16. Heartbeat Messenger**
```
Pair two Bangle.js watches.
Feel partner's heartbeat as vibrations.
When they're excited, you feel it.
Silent, intimate connection.
```

**17. Fortune Cookie**
```
Daily fortune/quote at random time.
Shake for bonus fortune.
Wisdom from various sources.
Share favorites.
```

**18. ISS Spotter**
```
Calculates ISS passes for your location.
Buzz alert when visible overhead.
Shows direction to look.
"ISS visible in 3 minutes, look NW!"
```

**19. Fidget Watch**
```
Digital fidget toy collection.
Tap: satisfying button clicks
Swipe: infinite scroll
Shake: snow globe effect
Just... satisfying.
```

**20. Morse Buzzer**
```
Type message, watch buzzes morse code.
Or: tap morse code, watch translates.
Secret communication!
Learn morse code game mode.
```

---

## Smart Home Integration Ideas

### Architecture Options

**Option A: ESP32 Bridge (Most Flexible)**
```
Bangle.js --BLE--> ESP32 --WiFi--> Smart Bulbs/Plugs
                        --MQTT--> Home Assistant
                        --HTTP--> Any API
```

**Option B: Direct BLE Bulbs**
```
Some smart bulbs have BLE (Philips Hue BLE, cheaper brands).
Bangle.js can control directly, no bridge needed.
Limited: only BLE-enabled devices.
```

**Option C: Phone Bridge**
```
Bangle.js --BLE--> Phone App --WiFi--> Smart Home
Uses Gadgetbridge or custom app.
Phone must be nearby.
```

### Smart Bulb Control Ideas

**21. Gesture Dimmer**
```
Twist wrist clockwise = brighter
Twist counter-clockwise = dimmer
Like turning an invisible knob.
Satisfying and intuitive.
```

**22. Shake Toggle**
```
Quick double-shake = lights on/off
Works even with screen off.
Fastest possible light control.
```

**23. Color Mood Ring**
```
Touch screen color wheel.
Drag finger to change bulb color.
Or: BPM sets color automatically.
Your room reflects your mood.
```

**24. Scene Swiper**
```
Swipe left/right through saved scenes:
← "Movie" - "Dinner" - "Work" - "Party" →
One more tap to activate.
```

**25. Circadian Lighting**
```
Auto-adjusts bulb color temperature.
Morning: cool blue-white (energizing)
Evening: warm orange (relaxing)
Follows sunrise/sunset for your location.
```

**26. Wake Light Alarm**
```
30 mins before alarm: lights start at 1%
Gradually increase to 100% at alarm time.
Simulates sunrise.
Way better than harsh alarm.
```

**27. Sleep Trigger**
```
Watch detects you've fallen asleep (no movement).
Automatically: dims lights to 0%,
locks smart lock, sets thermostat to night mode.
```

**28. Panic Mode**
```
Triple-shake or hold button 3 sec.
All lights flash red.
Sends alert to family.
Triggers alarm if configured.
```

**29. Presence Lighting**
```
Watch GPS/movement detects you entering room.
Lights turn on automatically.
Leave room = lights off after delay.
Per-room detection via compass heading.
```

**30. Music Sync (Experimental)**
```
Watch mic detects ambient music beat.
Bulbs pulse in sync.
Instant party mode!
(Requires mic access)
```

---

## Selected Apps to Build

Based on your interests (games + HR + practical), here are 3 apps that combine all three:

---

### App 1: Zen Maze (Game + HR)

**Concept**: Tilt labyrinth where your calmness affects gameplay.

```
┌─────────────────────────┐
│  ████████░░░████████    │
│  ░░░░░░░░░░░░░░░░░██    │
│  ██████████████░░░██    │
│  ██░░░░░░░░░░░░░░░██    │
│  ██░░████████████░██    │
│  ██░░██        ██░░░    │
│  ██░░██  ●     ██████   │  ← Ball
│  ██░░░░░░░░░░░░░░░░░░   │
│  ████████████████████   │
│                         │
│  HR: 72  Level: 3  ⭐47  │
└─────────────────────────┘

Mechanics:
- Tilt wrist to roll ball through maze
- TWIST: Lower HR = smoother ball control
  High HR = ball becomes "jittery"
- Creates incentive to stay calm while playing
- Multiple levels, star collection
- High score tracks both speed AND avg HR
```

**Why it's fun**: Natural biofeedback game. Getting frustrated makes it harder!

---

### App 2: Focus Flow (Pomodoro + HR + Gamification)

**Concept**: Pomodoro timer that gamifies focus using heart rate.

```
┌─────────────────────────┐
│      FOCUS TIME         │
│                         │
│       18:42             │
│      ═══════════        │
│                         │
│    ♥ 68 BPM (stable)    │
│                         │
│   ┌─────────────────┐   │
│   │ ▓▓▓▓▓▓▓▓░░░░░░░ │   │  ← Focus bar
│   └─────────────────┘   │
│                         │
│   🔥 STREAK: 4 days     │
│   ⭐ TODAY: 127 pts     │
│                         │
│   [PAUSE]    [SKIP]     │
└─────────────────────────┘

Mechanics:
- 25min focus / 5min break
- HR tracked throughout
- "Focus score" based on HR stability
  (Stable HR = deeper focus = more points)
- Daily/weekly streaks
- Buzz patterns for break time
- Stats: "Your best focus is 9-11am"
```

**Why it's practical**: Actually improves productivity + self-awareness.

---

### App 3: Shake Oracle (Fun + Quick)

**Concept**: Decision maker with personality.

```
┌─────────────────────────┐
│    🎱 SHAKE ORACLE      │
│                         │
│   ┌─────────────────┐   │
│   │                 │   │
│   │   "ABSOLUTELY   │   │
│   │      YES"       │   │
│   │                 │   │
│   └─────────────────┘   │
│                         │
│    Confidence: 94%      │
│    (based on your HR)   │
│                         │
│   ─────────────────────  │
│   [DICE]  [8BALL]  [YN] │
└─────────────────────────┘

Modes:
- Magic 8-Ball: Classic answers
- Dice: D6, D20, custom
- Yes/No: Simple binary
- Wheel: Add custom options

TWIST: "Confidence %" based on HR stability
when you shook. Calm = confident answer.
Nervous shake = "unclear, try again"
```

**Why it's fun**: Useful daily + the HR confidence is a fun gimmick.

---

## Implementation Plan

### Step 0: Consolidate All Bangle Projects

Create unified `bangle/` repository containing all Bangle.js projects:

```
bangle/
├── README.md                    # Overview of all projects
├── docs/
│   └── app-ideas.md             # This plan/ideas document
│
├── autopilot/                   # ← Move from bangle-autopilot/
│   ├── firmware/
│   ├── banglejs-app/
│   └── ...
│
├── rc/                          # ← Move from bangle-rc/
│   ├── esp32-firmware/
│   ├── banglejs-app/
│   ├── web-configurator/
│   └── ...
│
├── apps/                        # NEW standalone watch apps
│   ├── zen-maze/
│   │   ├── app.js
│   │   ├── app.info
│   │   └── levels.js
│   ├── focus-flow/
│   │   ├── app.js
│   │   ├── app.info
│   │   └── stats.js
│   └── shake-oracle/
│       ├── app.js
│       └── app.info
│
└── hardware/                    # Shared hardware docs
    └── esp32-wiring.md
```

### Build Order
1. **Shake Oracle** (simplest, ~100 lines)
2. **Focus Flow** (medium, ~200 lines)
3. **Zen Maze** (most complex, ~300 lines)

### Files per App
Each app needs:
- `app.js` - Main code
- `app.info` - Metadata for Bangle.js loader

### Verification
- Test accelerometer responsiveness
- Verify HRM readings work
- Check haptic feedback timing
- Test on actual Bangle.js 2
