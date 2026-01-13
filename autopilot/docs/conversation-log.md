# Bangle.js Autopilot - Origin Conversation

This document contains the original conversation that sparked this project.

---

## User Question

> do you know whats bangle.js 2?

## Response

Yes, Bangle.js 2 is an open-source, hackable smartwatch made by Espruino. Here are the key details:

**Hardware:**
- 176x176 pixel always-on 3-bit color LCD display
- GPS receiver
- Heart rate monitor (PPG sensor)
- Accelerometer and magnetometer (compass)
- Pressure sensor (altimeter)
- Bluetooth Low Energy (BLE)
- ~1 week battery life
- IP67 water resistant
- Physical button on the side

**Software:**
- Runs JavaScript via the Espruino interpreter
- Can be programmed directly from a web browser using Web Bluetooth
- Has an app store (Bangle.js App Loader) with community-contributed apps
- Supports custom watch faces, fitness tracking, notifications, and more
- Firmware is open source

**What makes it special:**
- Fully open source (hardware designs and software)
- Easy to program - you can write apps in JavaScript
- Active community creating apps and watch faces
- No vendor lock-in or cloud dependency
- Great for learning, prototyping, and custom wearable projects

It's popular among makers, developers, and anyone who wants full control over their smartwatch.

---

## User Question

> could you in theory run a simple autopilot software on it? it has almost all the features as modern uav avionics the only thing is how to connect actuators with it but mybe these ports on the back could make can output or something or maybe bluetooth could work as rc reciever/transmitter for rclink telemetry and controll separate actuators board? what do you think ultrathink

## Response

This is a really creative idea. Let me think through the feasibility seriously.

### What Bangle.js 2 brings to the table

| Sensor | Autopilot Use | Quality |
|--------|---------------|---------|
| GPS | Navigation, waypoints | ✓ Usable |
| Barometer | Altitude hold | ✓ Good |
| Magnetometer | Heading | ✓ Good |
| Accelerometer | Attitude | ⚠️ Partial |

### The critical problem: No gyroscope

This is the dealbreaker for a true autopilot. Accelerometers alone can't distinguish between:
- The aircraft tilting (gravity vector shift)
- The aircraft accelerating (inertial force)

During any maneuver, your attitude estimate would be garbage. Real flight controllers run gyro-based attitude loops at 1-8kHz.

### The JavaScript/Espruino bottleneck

Flight control loops need:
- 100-400Hz minimum for multirotors
- 50Hz might work for slow fixed-wings
- Deterministic timing (no GC pauses)

Espruino on a watch CPU? You'd be lucky to get stable 20-30Hz with sensor fusion, and JavaScript's garbage collector could introduce random latency spikes mid-flight.

### Your actuator board idea - this is actually the right approach

```
┌─────────────────┐         BLE/Serial        ┌──────────────────┐
│   Bangle.js 2   │◄────────────────────────► │  Actuator Board  │
│                 │                            │                  │
│  - GPS nav      │                            │  - IMU (gyro!)   │
│  - Mission logic│                            │  - PWM outputs   │
│  - Telemetry UI │                            │  - Stabilization │
│  - Logging      │                            │  - Fast loop     │
└─────────────────┘                            └──────────────────┘
     "Brain"                                      "Reflexes"
```

This splits it into:
- **Bangle.js**: High-level mission computer (waypoints, altitude targets, mode switching, telemetry display)
- **Actuator board**: Real-time stabilization with proper IMU (ESP32 + MPU6050, or STM32-based FC)

BLE latency (~15-50ms typical) is fine for high-level commands like "go to heading 270°" but not for stabilization.

### What could actually work

1. **Ground rover/boat** - No attitude stabilization needed, just GPS waypoint following. Totally feasible.

2. **Blimp/airship** - Inherently stable, slow dynamics, forgiving of control latency.

3. **Glider with strong dihedral** - Self-stabilizing airframe where Bangle just handles GPS return-to-home.

4. **Parachute/parafoil recovery** - Slow, stable, just needs heading control.

### The pogo pins

The 4 pogo pins give you GND, 3.3V, and 2 GPIO (which can do I2C/UART). You could connect a small I2C PWM driver (PCA9685) or serial-controlled ESC. Limited but workable.

### Verdict

**As a standalone autopilot: No.** Missing gyro and real-time performance make it unsuitable.

**As a mission computer paired with a $5 flight controller: Intriguing.** The Bangle handles navigation/UI/telemetry while a cheap STM32 FC handles stabilization. The watch becomes a wrist-mounted ground station that also flies the mission.

For a serious attempt, I'd look at an ESP32-S3 board with an MPU6050/ICM-20948 as the actuator board, communicating with Bangle.js over BLE. The watch shows a moving map, the ESP32 keeps it in the air.

---

## User Request

> make a repo here bangle autopilot with the first file containing this whole conversation untill now. and yes i would like to explore something like this what you just described and sketch out the esp32 actuator board design ultrathink

## Design Questions Asked

1. **What type of vehicle should this autopilot target first?**
   - User answer: "make it suitable for all types i know my hardware so it can be simple interfaces for simple actuation types"

2. **Which IMU sensor should we target?**
   - User answer: MPU6050 (Recommended)

3. **What's your preferred hardware approach for the first prototype?**
   - User answer: Both - breadboard then PCB

---

## Resulting Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         BANGLE.JS 2 (Mission Computer)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐  │
│  │    GPS      │  │  Waypoint   │  │   Flight    │  │  Watch UI     │  │
│  │  Navigation │  │  Manager    │  │   Modes     │  │  & Telemetry  │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  └───────────────┘  │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │ BLE (commands @ 10-20Hz)
                               │ • Target heading
                               │ • Target altitude
                               │ • Flight mode
                               │ • Arm/Disarm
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

## ESP32 Actuator Board Schematic

```
                    5V Input (from BEC)
                         │
                         ▼
                    ┌─────────┐
                    │AMS1117  │──────► 3.3V Rail
                    │  3.3V   │
                    └────┬────┘
            100µF ───┴─── GND

═══════════════════════════════════════════════════════════════

         3.3V ◄────────────────────────────────────────────────
          │                                                    │
          │    ┌──────────────────────────────────────────┐   │
          └───►│              ESP32-S3-WROOM              │   │
               │                                          │   │
    ┌───────┐  │  GPIO1  ─────────────────► PWM1 (Servo) │   │
    │MPU6050│◄─┼─ GPIO8 (SDA) ◄──┐                       │   │
    │       │  │  GPIO9 (SCL) ◄──┼─► I2C Bus             │   │
    │       │  │                 │                        │   │
    └───────┘  │  GPIO2  ─────────────────► PWM2 (Servo) │   │
               │                 │                        │   │
    ┌───────┐  │  GPIO3  ─────────────────► PWM3 (Servo) │   │
    │BMP280 │◄─┼─────────────────┘                       │   │
    └───────┘  │  GPIO4  ─────────────────► PWM4 (Servo) │   │
               │                                          │   │
    Battery ──►│  GPIO5 (ADC) ◄── Voltage Divider        │   │
    Voltage    │                  (10k/3.3k for 4S)      │   │
               │                                          │   │
               │  GPIO17 (TX) ───► UART (Telemetry out)  │   │
               │  GPIO18 (RX) ◄── UART (optional)        │   │
               │                                          │   │
               │  [Internal BLE] ◄────► Bangle.js 2      │   │
               │                                          │   │
               │  USB-C ──────── Programming/Debug        │   │
               └──────────────────────────────────────────┘   │
                                                              │
         GND ◄────────────────────────────────────────────────┘
```

## Breadboard Wiring

```
ESP32-S3 DevKit          MPU6050 (GY-521)         BMP280
═══════════════          ════════════════         ══════
    3.3V ────────────────► VCC ◄─────────────────► VIN
    GND  ────────────────► GND ◄─────────────────► GND
    GPIO8 (SDA) ─────────► SDA ◄─────────────────► SDA
    GPIO9 (SCL) ─────────► SCL ◄─────────────────► SCL

    GPIO1 ───────────────► Servo 1 Signal (orange wire)
    GPIO2 ───────────────► Servo 2 Signal
    GPIO3 ───────────────► Servo 3 Signal
    GPIO4 ───────────────► Servo 4 Signal

    Servo Power: Connect servo red wire to 5V (external BEC)
                 Connect servo brown wire to GND (common ground!)
```

## Universal Mixer System

The firmware supports multiple vehicle types through configurable mixers:

**Fixed-Wing (MIXER_FIXED_WING)**
```
Channel 1: Aileron  = Roll output
Channel 2: Elevator = Pitch output
Channel 3: Rudder   = Yaw output
Channel 4: Throttle = Direct throttle
```

**Quadcopter X (MIXER_QUAD_X)**
```
         Front
      M1(CW)  M2(CCW)
          ╲  ╱
           ╳
          ╱  ╲
     M4(CCW)  M3(CW)
         Back

M1 = Throttle - Roll + Pitch - Yaw
M2 = Throttle + Roll + Pitch + Yaw
M3 = Throttle + Roll - Pitch - Yaw
M4 = Throttle - Roll - Pitch + Yaw
```

**Differential Drive Rover (MIXER_ROVER_DIFF)**
```
Channel 1: Left motor  = Throttle - Yaw
Channel 2: Right motor = Throttle + Yaw
```

**Car/Ackermann (MIXER_ROVER_CAR)**
```
Channel 1: Steering servo = Yaw output
Channel 2: Throttle ESC   = Direct throttle
```

**Boat (MIXER_BOAT)**
```
Channel 1: Rudder servo = Yaw output
Channel 2: Motor ESC    = Direct throttle
```

## BLE Protocol

### Command Packet Format (Bangle → ESP32)
```
Byte 0:    Command type
Bytes 1-N: Payload

Commands:
  0x01 ARM          - Arm motors (no payload)
  0x02 DISARM       - Disarm motors (no payload)
  0x10 SET_MODE     - [mode_byte]
  0x20 SET_HEADING  - [heading_hi, heading_lo] (0-359°)
  0x21 SET_ALTITUDE - [alt_hi, alt_lo] (meters)
  0x22 SET_THROTTLE - [throttle] (0-100%)
  0x30 SET_PID      - [axis, P, I, D] (tuning)
```

### Telemetry Packet Format (ESP32 → Bangle)
```
Bytes 0-1:   Roll (int16, degrees * 10)
Bytes 2-3:   Pitch (int16, degrees * 10)
Bytes 4-5:   Heading (uint16, degrees)
Bytes 6-7:   Altitude (int16, meters)
Byte 8:      Battery voltage (uint8, volts * 10)
Byte 9:      Armed status (0/1)
Byte 10:     Flight mode
Byte 11:     Flags (GPS fix, failsafe, etc.)
```

## Breadboard Shopping List

| Item | Example Part | Qty | ~Price |
|------|--------------|-----|--------|
| ESP32-S3 DevKit | ESP32-S3-DevKitC-1 | 1 | $8 |
| MPU6050 breakout | GY-521 module | 1 | $2 |
| BMP280 breakout | GY-BMP280 module | 1 | $2 |
| Breadboard | 830 tie-points | 1 | $3 |
| Jumper wires | M-M, M-F pack | 1 | $3 |
| Servo (for testing) | SG90 or similar | 1 | $2 |
| USB-C cable | For programming | 1 | - |
| **Total** | | | **~$20** |

---

*This conversation took place on 2026-01-13 and led to the creation of this repository.*
