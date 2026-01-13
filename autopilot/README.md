# Bangle.js Autopilot

A DIY autopilot system using **Bangle.js 2** as a mission computer paired with an **ESP32-based flight controller**.

## Concept

```
┌─────────────────┐         BLE            ┌──────────────────┐
│   Bangle.js 2   │◄──────────────────────►│  ESP32 Actuator  │
│                 │                         │      Board       │
│  - GPS nav      │                         │                  │
│  - Waypoints    │                         │  - IMU (gyro!)   │
│  - Flight modes │                         │  - PWM outputs   │
│  - Telemetry UI │                         │  - Stabilization │
└─────────────────┘                         └──────────────────┘
     "Brain"                                    "Reflexes"
```

The Bangle.js watch handles high-level navigation (GPS waypoints, mission planning) while the ESP32 board handles real-time stabilization with a proper IMU.

## Why This Architecture?

Bangle.js 2 has GPS, barometer, and magnetometer - but **no gyroscope**. Without a gyro, real-time attitude stabilization is impossible. The solution: split the system into two parts that communicate over BLE.

## Supported Vehicles

The firmware uses configurable mixers to support:
- Fixed-wing aircraft
- Quadcopters (X configuration)
- Differential drive rovers
- Car/Ackermann steering
- Boats

## Hardware

### ESP32 Actuator Board

| Component | Part | Cost |
|-----------|------|------|
| MCU | ESP32-S3-WROOM-1 | $4 |
| IMU | MPU6050 (GY-521) | $2 |
| Barometer | BMP280 | $2 |
| Regulator | AMS1117-3.3 | $0.20 |
| **Total** | | **~$15-20** |

See [hardware/bom.md](hardware/bom.md) for full bill of materials.

### Breadboard Wiring

```
ESP32-S3 DevKit          MPU6050 (GY-521)         BMP280
═══════════════          ════════════════         ══════
    3.3V ────────────────► VCC ◄─────────────────► VIN
    GND  ────────────────► GND ◄─────────────────► GND
    GPIO8 (SDA) ─────────► SDA ◄─────────────────► SDA
    GPIO9 (SCL) ─────────► SCL ◄─────────────────► SCL

    GPIO1 ───────────────► Servo 1 Signal
    GPIO2 ───────────────► Servo 2 Signal
    GPIO3 ───────────────► Servo 3 Signal
    GPIO4 ───────────────► Servo 4 Signal
```

## Project Structure

```
bangle-autopilot/
├── docs/
│   └── conversation-log.md     # Origin story
├── hardware/
│   ├── schematic/              # KiCad files
│   ├── pcb/
│   └── bom.md                  # Bill of materials
├── firmware/
│   └── esp32-flight-controller/
│       ├── src/
│       │   ├── main.cpp
│       │   ├── imu.cpp         # Sensor reading
│       │   ├── ahrs.cpp        # Attitude estimation
│       │   ├── pid.cpp         # Control loops
│       │   ├── pwm_output.cpp  # Servo/ESC output
│       │   ├── ble_comms.cpp   # BLE communication
│       │   └── failsafe.cpp    # Safety handling
│       └── platformio.ini
├── banglejs-app/
│   └── autopilot/              # Bangle.js app
│       ├── app.js
│       ├── nav.js              # GPS navigation
│       ├── ble.js              # BLE protocol
│       └── ui.js               # Watch UI
└── README.md
```

## Getting Started

### Prerequisites

- [PlatformIO](https://platformio.org/) for ESP32 firmware
- [Bangle.js App Loader](https://banglejs.com/apps/) for watch app
- Bangle.js 2 watch
- ESP32-S3 development board
- MPU6050 and BMP280 breakout boards

### Build Firmware

```bash
cd firmware/esp32-flight-controller
pio run
pio run --target upload
```

### Install Bangle.js App

Upload the `banglejs-app/autopilot/` folder via the Bangle.js App Loader.

## Flight Modes

| Mode | Description |
|------|-------------|
| DISARMED | Safe, motors off |
| STABILIZE | Self-level, manual throttle |
| ALT_HOLD | Hold altitude |
| HEADING_HOLD | Hold compass heading |
| GPS_HOLD | Hold position |
| AUTO | Follow waypoints |
| RTH | Return to home |

## Safety Warning

This is an experimental DIY project. Flying autonomous vehicles carries inherent risks. Always:
- Test on the ground first
- Use a ground rover before aircraft
- Keep a manual override ready
- Fly in open areas away from people
- Check local regulations

## License

MIT License - See LICENSE file

## Origin

See [docs/conversation-log.md](docs/conversation-log.md) for the conversation that started this project.
