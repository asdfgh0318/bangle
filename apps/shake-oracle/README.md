# Shake Oracle

A decision maker app with heart rate-based confidence for Bangle.js 2.

## Features

- **3 Modes**: Magic 8-Ball, Dice (D4-D100), Yes/No
- **HR Confidence**: Stable heart rate = confident answers, nervous shake = "unclear"
- **Haptic Feedback**: Vibrates on shake and result
- **Swipe Navigation**: Swipe left/right to change modes

## How to Use

1. Think of a question
2. Shake your wrist
3. Get an answer with confidence percentage

The confidence is based on your heart rate stability - stay calm for more decisive answers!

## Modes

| Mode | What it does |
|------|--------------|
| 8-BALL | Classic Magic 8-Ball answers (22 responses) |
| DICE | Roll D4, D6, D8, D10, D12, D20, or D100 |
| YES/NO | Simple binary with confidence |

## Screenshots

```
┌─────────────────────┐
│     8BALL  72♥      │
│                     │
│    ╭───────────╮    │
│    │ABSOLUTELY │    │
│    │   YES     │    │
│    ╰───────────╯    │
│                     │
│   Confidence: 87%   │
│      ◀ swipe ▶      │
└─────────────────────┘
```

## Installation

Upload via [Bangle.js App Loader](https://banglejs.com/apps/) or copy files manually.

## Files

- `app.js` - Main application (315 lines)
- `app.info` - App metadata
- `app.png` - 48x48 icon

## Controls

- **Shake**: Generate new result
- **Swipe Left/Right**: Change mode
- **Tap Bottom**: Cycle dice type (in DICE mode)
