# Zen Maze

A tilt labyrinth game where calmness improves control for Bangle.js 2.

## Features

- **Tilt Control**: Roll ball by tilting your wrist
- **HR Affects Gameplay**: Lower heart rate = smoother ball control
- **5 Levels**: Progressively challenging mazes
- **Star Collection**: Collect stars for bonus points
- **High Scores**: Saved per level

## How to Play

1. Tilt your wrist to roll the ball through the maze
2. Collect yellow stars for bonus points
3. Reach the green goal to complete the level
4. Stay calm - high heart rate makes the ball jittery!

## The Calmness Mechanic

| Heart Rate | Effect |
|------------|--------|
| Low + Stable | Smooth, precise control |
| Medium | Normal control |
| High / Erratic | Ball becomes jittery, harder to control |

This creates a unique challenge: getting frustrated makes the game harder!

## Scoring

```
Score = (Stars × 100) + (Calmness × 10)
```

## Screenshots

```
┌─────────────────────┐
│ LVL 3  2/2⭐ CALM:78 │
├─────────────────────┤
│ ████████░░████████  │
│ ░░░░░░░░░░░░░░░░██  │
│ ██████████████░░██  │
│ ██░░░░░░░░░░░░░░██  │
│ ██░░████████████░█  │
│ ██░░██    ●   ██░░  │
│ ██░░██        █████ │
│ ██░░░░░░░░░░░░░░░░  │
│ ████████████████████│
└─────────────────────┘
```

## Installation

Upload via [Bangle.js App Loader](https://banglejs.com/apps/) or copy files manually.

## Files

- `app.js` - Main application (450 lines)
- `app.info` - App metadata
- `app.png` - 48x48 icon

## Controls

- **Tilt Wrist**: Move ball
- **Tap Screen**: Start game / Next level
- **Button**: Restart current level

## Levels

1. Simple intro maze
2. Spiral path
3. Zigzag corridors
4. Chamber maze
5. Challenge maze
