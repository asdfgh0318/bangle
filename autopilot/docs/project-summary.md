# Bangle.js Autopilot - Project Summary

Created: 2026-01-13

## Repository Structure

```
bangle-autopilot/
├── README.md                           # Project overview
├── docs/
│   ├── conversation-log.md             # Origin conversation
│   └── project-summary.md              # This file
├── hardware/
│   └── bom.md                          # Bill of materials (~$20 prototype)
├── firmware/esp32-flight-controller/
│   ├── platformio.ini                  # Build config
│   ├── include/
│   │   ├── config.h                    # Pin definitions, constants
│   │   ├── imu.h, ahrs.h, pid.h        # Sensor & control headers
│   │   ├── mixer.h, pwm_output.h       # Output headers
│   │   ├── ble_comms.h, failsafe.h     # Communication & safety
│   └── src/
│       ├── main.cpp                    # Entry point, FreeRTOS tasks
│       ├── imu.cpp                     # MPU6050 driver
│       ├── ahrs.cpp                    # Madgwick filter
│       ├── pid.cpp                     # Cascaded PID loops
│       ├── mixer.cpp                   # Vehicle-type mixers
│       ├── pwm_output.cpp              # Servo/ESC output
│       ├── ble_comms.cpp               # BLE server
│       └── failsafe.cpp                # Safety system
└── banglejs-app/autopilot/
    ├── app.info                        # App metadata
    ├── app.js                          # Main app
    ├── ble.js                          # BLE client
    ├── nav.js                          # GPS navigation math
    └── ui.js                           # Watch display
```

## Key Features Implemented

### ESP32 Firmware

- **1kHz IMU reading** with Madgwick sensor fusion for attitude estimation
- **400Hz PID control loops** - cascaded rate + angle controllers
- **Universal mixer** supporting:
  - Fixed-wing (aileron, elevator, rudder, throttle)
  - Quadcopter X configuration
  - Differential drive rover
  - Car/Ackermann steering
  - Boat (rudder + throttle)
- **BLE server** with command parsing and 20Hz telemetry
- **Failsafe system** with vehicle-aware protective actions

### Bangle.js App

- BLE connection management with auto-reconnect
- GPS waypoint navigation with bearing/distance calculations
- Artificial horizon display showing roll/pitch
- Flight mode cycling via button press
- RTH (Return-to-Home) support
- Real-time telemetry display (attitude, heading, altitude, battery)

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         BANGLE.JS 2 (Mission Computer)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐  │
│  │    GPS      │  │  Waypoint   │  │   Flight    │  │  Watch UI     │  │
│  │  Navigation │  │  Manager    │  │   Modes     │  │  & Telemetry  │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────────┘  │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │ BLE (commands @ 10-20Hz)
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    ESP32 ACTUATOR BOARD (Flight Controller)             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐  │
│  │  IMU Read   │  │   AHRS      │  │  PID Loops  │  │  PWM Output   │  │
│  │  (1kHz)     │─►│  Madgwick   │─►│  (400Hz)    │─►│  Servos/ESCs  │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────────┘  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                     │
│  │  Barometer  │  │  Failsafe   │  │  BLE Recv   │                     │
│  │  (50Hz)     │  │  Handler    │  │  Commands   │                     │
│  └─────────────┘  └─────────────┘  └─────────────┘                     │
└─────────────────────────────────────────────────────────────────────────┘
```

## Hardware Requirements

### Breadboard Prototype (~$20)

| Item | Part | Price |
|------|------|-------|
| ESP32-S3 DevKit | ESP32-S3-DevKitC-1 | $8 |
| IMU Module | GY-521 (MPU6050) | $2 |
| Barometer | GY-BMP280 | $2 |
| Breadboard | 830 tie-points | $3 |
| Jumper wires | M-M, M-F pack | $3 |
| Test servo | SG90 | $2 |

### Wiring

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

## Next Steps

1. **Order components** - See hardware/bom.md for full list
2. **Wire breadboard** - Follow wiring diagram above
3. **Flash ESP32**:
   ```bash
   cd firmware/esp32-flight-controller
   pio run --target upload
   ```
4. **Upload Bangle.js app** - Via banglejs.com/apps loader
5. **Test BLE connection** - Verify telemetry on watch display
6. **Bench test** - Connect servo, verify PWM response
7. **Ground vehicle test** - Safest first platform
8. **Design custom PCB** - After breadboard validation

## Flight Modes

| Mode | Name | Description |
|------|------|-------------|
| 0 | DISARMED | Safe, motors off |
| 1 | MANUAL | Pass-through |
| 2 | STABILIZE | Self-level |
| 3 | ALT_HOLD | Hold altitude |
| 4 | HEADING_HOLD | Hold compass heading |
| 5 | GPS_HOLD | Hold position |
| 6 | AUTO | Follow waypoints |
| 7 | RTH | Return to home |

## Safety Warning

This is an experimental DIY project. Flying autonomous vehicles carries inherent risks. Always:
- Test on the ground first
- Use a ground rover before aircraft
- Keep a manual override ready
- Fly in open areas away from people
- Check local regulations
