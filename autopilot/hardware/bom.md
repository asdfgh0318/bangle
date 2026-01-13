# Bill of Materials

## Breadboard Prototype

For initial development and testing.

| Item | Part Number | Description | Qty | Unit Price | Total |
|------|-------------|-------------|-----|------------|-------|
| ESP32-S3 DevKit | ESP32-S3-DevKitC-1 | Development board with USB-C | 1 | $8.00 | $8.00 |
| IMU Module | GY-521 | MPU6050 6-axis accelerometer/gyroscope | 1 | $2.00 | $2.00 |
| Barometer Module | GY-BMP280 | BMP280 pressure sensor | 1 | $2.00 | $2.00 |
| Breadboard | - | 830 tie-point solderless breadboard | 1 | $3.00 | $3.00 |
| Jumper Wires | - | Male-Male and Male-Female assortment | 1 | $3.00 | $3.00 |
| Test Servo | SG90 | 9g micro servo for testing | 1 | $2.00 | $2.00 |
| USB-C Cable | - | For programming/power | 1 | $0.00 | $0.00 |
| **TOTAL** | | | | | **$20.00** |

## Custom PCB Version

For final flight-ready boards.

### Main Components

| Item | Part Number | Description | Qty | Unit Price | Total |
|------|-------------|-------------|-----|------------|-------|
| MCU Module | ESP32-S3-WROOM-1-N8 | 8MB flash, PCB antenna | 1 | $4.00 | $4.00 |
| IMU | MPU6050 | 6-axis MEMS (QFN-24) | 1 | $1.50 | $1.50 |
| Barometer | BMP280 | Pressure sensor (LGA-8) | 1 | $1.50 | $1.50 |
| LDO Regulator | AMS1117-3.3 | 3.3V 1A regulator (SOT-223) | 1 | $0.20 | $0.20 |

### Passive Components

| Item | Value | Package | Qty | Unit Price | Total |
|------|-------|---------|-----|------------|-------|
| Capacitor | 100µF 10V | SMD 1206 | 2 | $0.05 | $0.10 |
| Capacitor | 10µF 10V | SMD 0805 | 4 | $0.02 | $0.08 |
| Capacitor | 100nF | SMD 0603 | 6 | $0.01 | $0.06 |
| Resistor | 10kΩ | SMD 0603 | 4 | $0.01 | $0.04 |
| Resistor | 3.3kΩ | SMD 0603 | 1 | $0.01 | $0.01 |

### Connectors

| Item | Description | Qty | Unit Price | Total |
|------|-------------|-----|------------|-------|
| JST-SH 3-pin | Servo connectors (PWM out) | 6 | $0.15 | $0.90 |
| JST-SH 4-pin | I2C expansion | 1 | $0.15 | $0.15 |
| USB-C Receptacle | 16-pin SMD | 1 | $0.50 | $0.50 |
| Pin Header | 2.54mm for debug | 1 | $0.20 | $0.20 |

### PCB

| Item | Description | Qty | Unit Price | Total |
|------|-------------|-----|------------|-------|
| PCB | 2-layer, 50x35mm, HASL | 5 | $1.00 | $5.00 |

### PCB Version Total

| Category | Total |
|----------|-------|
| Main Components | $7.20 |
| Passives | $0.29 |
| Connectors | $1.75 |
| PCB (5 boards) | $5.00 |
| **TOTAL (per board)** | **~$15** |

## Where to Buy

### AliExpress (cheapest, slow shipping)
- ESP32-S3-WROOM modules
- GY-521 (MPU6050) modules
- GY-BMP280 modules
- Passive components

### LCSC (good for PCB components)
- All SMD components for custom PCB
- Integrated with JLCPCB for assembly

### Amazon/Local (faster shipping)
- ESP32-S3 DevKit boards
- Breadboards and jumper wires
- Servos for testing

### PCB Fabrication
- JLCPCB: $2 for 5 boards (50x50mm)
- PCBWay: Similar pricing
- OSH Park: Higher quality, higher price

## Optional Upgrades

| Item | Description | Price | Notes |
|------|-------------|-------|-------|
| ICM-20948 | 9-axis IMU with magnetometer | $5-8 | Better than MPU6050, includes compass |
| BMP388 | High-precision barometer | $3 | Better altitude resolution |
| GPS Module | BN-220 or similar | $10 | For ESP32-side GPS (redundancy) |
| LoRa Module | SX1276 | $5 | Long-range telemetry option |
