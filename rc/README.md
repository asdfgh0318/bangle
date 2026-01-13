# Bangle RC

Control small robots with your Bangle.js 2 smartwatch using hand gestures and heart rate.

## Features

- **Tilt to steer** - Roll your wrist left/right to turn, pitch forward/back for throttle
- **Touch joystick** - Virtual joystick on watch screen
- **Gesture commands** - Shake to honk, double-tap for lights, shake+tap for nitro boost
- **Heart rate modes**:
  - Speed Boost: Higher BPM = faster movement
  - Zen Racing: Calmer you are, faster you go
  - Emotion LEDs: Colors show your excitement level
- **Heartbeat sync** - LEDs pulse with your actual heartbeat
- **Web configurator** - Configure via browser, no app needed

## Quick Start

```
1. Flash ESP32 with firmware
2. Install app on Bangle.js 2
3. Open configurator in Chrome
4. Play!
```

## Hardware (~$18)

| Component | Part | Price |
|-----------|------|-------|
| ESP32 DevKit | Any ESP32 with BLE | $4 |
| Motor Driver | L298N or DRV8833 | $2 |
| Motors | 2x DC motors | $3 |
| LEDs | WS2812 strip (8+ LEDs) | $2 |
| Power | 2x 18650 or 4xAA | $2 |
| Chassis | 3D print or RC kit | $5 |

## Wiring

```
ESP32          Motor Driver       Motors
─────          ────────────       ──────
GPIO25 ──────► IN1
GPIO26 ──────► IN2 ─────────────► Motor A
GPIO27 ──────► IN3
GPIO14 ──────► IN4 ─────────────► Motor B
GND ─────────► GND
               VCC ◄───────────── Battery

GPIO13 ──────► WS2812 Data
```

## Project Structure

```
bangle-rc/
├── esp32-firmware/     # PlatformIO project
│   └── src/
│       ├── main.cpp    # Entry + BLE
│       ├── motor.cpp   # Motor control
│       └── leds.cpp    # WS2812 + heartbeat
├── banglejs-app/       # Watch app
│   ├── app.js          # Main app
│   └── app.info        # Metadata
└── web-configurator/   # Browser config tool
    ├── index.html
    ├── style.css
    └── app.js
```

## Building

### ESP32 Firmware
```bash
cd esp32-firmware
pio run --target upload
```

### Bangle.js App
Upload via [Bangle.js App Loader](https://banglejs.com/apps/)

### Web Configurator
Open `web-configurator/index.html` in Chrome, or host on GitHub Pages.

## Control Modes

### Tilt (Default)
- Roll wrist = steering
- Pitch forward = throttle
- Button = boost

### Touch Joystick
- Drag on screen for direction
- Tap buttons for boost/stop

### Gestures
- Shake = honk
- Double-tap = lights
- Shake + tap = nitro (3s cooldown)

## BPM Modes

| Mode | Effect |
|------|--------|
| Speed Boost | Higher HR = faster (up to +20%) |
| Zen Racing | Lower HR = faster (stay calm to win!) |
| Emotion LEDs | Color gradient: blue (calm) → red (excited) |
| Heartbeat Sync | LEDs pulse with your heartbeat |

## License

MIT
