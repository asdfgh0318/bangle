# Bangle RC - Wearable Robot Control

## Concept

A lightweight, fun system to control small robots using Bangle.js 2 watch with:
- **Hand motion** (tilt to steer)
- **Touch controls** (virtual joystick/gestures)
- **Heart rate integration** (BPM affects speed/LEDs)
- **Web Bluetooth configurator** (no app install needed)

## Setup Flow

```
1. Flash ESP32 on robot (one-time, via laptop)
2. Put on Bangle.js watch
3. Open web configurator on phone/laptop
4. Connect via Bluetooth, configure
5. Play!
```

## Architecture

```
┌─────────────────────────────────────────┐
│            BANGLE.JS 2 WATCH            │
│  ┌───────────┐  ┌───────────┐           │
│  │ Accel/Gyro│  │  Touch    │  ┌─────┐  │
│  │ (tilt)    │  │  Screen   │  │ PPG │  │
│  └─────┬─────┘  └─────┬─────┘  │(BPM)│  │
│        │              │        └──┬──┘  │
│        └──────┬───────┘           │     │
│               ▼                   │     │
│         ┌──────────┐              │     │
│         │ Control  │◄─────────────┘     │
│         │  Logic   │                    │
│         └────┬─────┘                    │
└──────────────┼──────────────────────────┘
               │ BLE (20Hz)
               ▼
┌─────────────────────────────────────────┐
│              ESP32 ROBOT                │
│  ┌──────────┐  ┌──────────┐             │
│  │  Motor   │  │   LED    │             │
│  │  Driver  │  │  Strip   │             │
│  └──────────┘  └──────────┘             │
└─────────────────────────────────────────┘
```

## Control Modes

### 1. Tilt Control (Default)
```
         Forward
            ▲
            │
  Left ◄────┼────► Right
            │
            ▼
         Backward

- Roll wrist left/right = steering
- Pitch forward/back = throttle
- Button = boost or brake
```

### 2. Touch Joystick
```
┌─────────────────┐
│    ┌───────┐    │
│    │   ●   │    │  Drag thumb
│    │  ╱    │    │  for direction
│    └───────┘    │
│                 │
│  [BOOST] [STOP] │
└─────────────────┘
```

### 3. Gesture Commands
- **Shake** = Honk/beep
- **Double-tap screen** = Toggle headlights
- **Shake + tap** = Nitro boost (3 sec cooldown)
- **Twist wrist** = Spin 180°
- **Flick up** = Short speed burst

## BPM Features (All Three Modes - Switchable)

### Mode 1: Emotion LEDs
```
BPM Range → LED Color
< 70      → Blue (zen)
70-90     → Green (calm)
90-110    → Yellow (excited)
110-130   → Orange (pumped)
> 130     → Red (racing!)
```

### Mode 2: Speed Boost
```
baseline_bpm = 75 (configurable)
boost = (current_bpm - baseline_bpm) / baseline_bpm
speed_multiplier = 1.0 + (boost * 0.2)  // Max 20% boost
```

### Mode 3: Zen Racing
```
The CALMER you are, the FASTER you go!
speed = max_speed * (baseline_bpm / current_bpm)
```

### Heartbeat Sync LEDs
```
LEDs pulse in rhythm with your actual heartbeat.
Each beat triggers a flash/fade animation.
Creates visible "aura" of your heart state.
```

## Hardware (~$18)

| Component | Purpose | ~Price |
|-----------|---------|--------|
| ESP32 DevKit | Brain + BLE | $4 |
| L298N or DRV8833 | Motor driver | $2 |
| 2x DC motors | Movement | $3 |
| WS2812 LED strip | BPM indicator | $2 |
| Battery holder | 2x 18650 or 4xAA | $2 |
| Chassis | 3D print or kit | $5 |

### Wiring
```
ESP32                Motor Driver         Motors
──────               ────────────         ──────
GPIO25 ────────────► IN1
GPIO26 ────────────► IN2 ───────────────► Motor A
GPIO27 ────────────► IN3
GPIO14 ────────────► IN4 ───────────────► Motor B
GND ───────────────► GND
                     VCC ◄─────────────── Battery

GPIO13 ────────────► WS2812 Data In (LEDs)
```

## BLE Protocol

### Watch → Robot (Control Packet, 20Hz)
```
Byte 0: Steering    (-100 to +100, signed)
Byte 1: Throttle    (-100 to +100, signed)
Byte 2: BPM         (beats per minute)
Byte 3: Buttons     (bit flags: boost, brake, honk, lights)
```

### Robot → Watch (Status, 5Hz)
```
Byte 0: Battery %
Byte 1: Status flags
```

## Web Configurator (GitHub Pages)

A simple HTML page using Web Bluetooth API.
- No app install needed
- Works on any phone/laptop with Chrome
- Zero server cost
