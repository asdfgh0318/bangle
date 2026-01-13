# Focus Flow

A Pomodoro timer with heart rate gamification for Bangle.js 2.

## Features

- **Pomodoro Timer**: 25min focus / 5min break cycles
- **HR Gamification**: Stable heart rate = higher focus score = more points
- **Daily Streaks**: Track consecutive days of focus sessions
- **Persistent Stats**: Points and streaks saved between sessions

## How to Use

1. Tap screen or press button to start a focus session
2. Stay calm and focused for 25 minutes
3. Earn points based on your HR stability
4. Take a 5-minute break
5. Repeat!

## Scoring

| Source | Points |
|--------|--------|
| Complete session | 100 base |
| HR stability bonus | Up to 50 |
| Streak bonus | 5 per day (max 50) |

## Screenshots

```
┌─────────────────────┐
│ FOCUS      72♥   #3 │
├─────────────────────┤
│                     │
│       18:42         │
│    ═══════════      │
│                     │
│    FOCUS SCORE      │
│   [▓▓▓▓▓▓▓░░░] 73%  │
│                     │
│  BTN:PAUSE TAP:STOP │
└─────────────────────┘
```

## States

| State | Color | Description |
|-------|-------|-------------|
| Ready | Black | Tap to start |
| Focus | Blue | 25min countdown |
| Break | Green | 5min rest |
| Paused | Orange | Session paused |

## Installation

Upload via [Bangle.js App Loader](https://banglejs.com/apps/) or copy files manually.

## Files

- `app.js` - Main application (380 lines)
- `app.info` - App metadata
- `app.png` - 48x48 icon

## Controls

- **Tap Screen**: Start session (when idle) / Stop (when running)
- **Button**: Start / Pause / Resume / Skip break
