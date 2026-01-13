/**
 * Bangle.js Autopilot - Configuration
 */

#ifndef CONFIG_H
#define CONFIG_H

// =============================================================================
// PIN DEFINITIONS
// =============================================================================

// I2C pins
#define PIN_SDA         8
#define PIN_SCL         9

// PWM output pins
#define PIN_PWM1        1   // Servo/Motor 1 (Aileron / Motor FL)
#define PIN_PWM2        2   // Servo/Motor 2 (Elevator / Motor FR)
#define PIN_PWM3        3   // Servo/Motor 3 (Rudder / Motor BR)
#define PIN_PWM4        4   // Servo/Motor 4 (Throttle / Motor BL)
#define PIN_PWM5        5   // Aux 1
#define PIN_PWM6        6   // Aux 2

// ADC pins
#define PIN_VBAT        7   // Battery voltage (via divider)

// UART pins (for telemetry radio)
#define PIN_UART_TX     17
#define PIN_UART_RX     18

// =============================================================================
// PWM CONFIGURATION
// =============================================================================

#define MAX_PWM_CHANNELS    6
#define PWM_FREQUENCY       50      // Hz (standard servo)
#define PWM_RESOLUTION      16      // bits
#define PWM_MIN_US          1000    // microseconds
#define PWM_MAX_US          2000    // microseconds
#define PWM_MID_US          1500    // microseconds

// Motor arming
#define MOTOR_ARM_US        1000    // ESC arm value
#define MOTOR_DISARM_US     900     // Below minimum

// =============================================================================
// IMU CONFIGURATION
// =============================================================================

#define IMU_I2C_ADDR        0x68    // MPU6050 default address
#define IMU_SAMPLE_RATE_HZ  1000

// Gyro full scale range
#define GYRO_RANGE_DEG_S    500     // +/- 500 deg/s

// Accelerometer full scale range
#define ACCEL_RANGE_G       4       // +/- 4g

// =============================================================================
// AHRS CONFIGURATION
// =============================================================================

// Madgwick filter gain (higher = faster convergence, more noise)
#define MADGWICK_BETA       0.1f

// =============================================================================
// PID CONFIGURATION
// =============================================================================

// Rate PID defaults (inner loop)
#define PID_ROLL_RATE_P     0.5f
#define PID_ROLL_RATE_I     0.0f
#define PID_ROLL_RATE_D     0.01f

#define PID_PITCH_RATE_P    0.5f
#define PID_PITCH_RATE_I    0.0f
#define PID_PITCH_RATE_D    0.01f

#define PID_YAW_RATE_P      0.8f
#define PID_YAW_RATE_I      0.0f
#define PID_YAW_RATE_D      0.0f

// Angle PID defaults (outer loop)
#define PID_ROLL_ANGLE_P    4.0f
#define PID_PITCH_ANGLE_P   4.0f

// Output limits
#define PID_OUTPUT_LIMIT    500.0f

// =============================================================================
// MIXER CONFIGURATION
// =============================================================================

typedef enum {
    MIXER_DISABLED = 0,
    MIXER_FIXED_WING,
    MIXER_QUAD_X,
    MIXER_QUAD_PLUS,
    MIXER_ROVER_DIFF,
    MIXER_ROVER_CAR,
    MIXER_BOAT
} MixerType;

#define MIXER_TYPE_DEFAULT  MIXER_FIXED_WING

// =============================================================================
// FLIGHT MODES
// =============================================================================

typedef enum {
    MODE_DISARMED = 0,
    MODE_MANUAL,
    MODE_STABILIZE,
    MODE_ALT_HOLD,
    MODE_HEADING_HOLD,
    MODE_GPS_HOLD,
    MODE_AUTO,
    MODE_RTH
} FlightMode;

// =============================================================================
// BLE CONFIGURATION
// =============================================================================

#define BLE_DEVICE_NAME         "BangleAP"
#define BLE_SERVICE_UUID        "FFE0"
#define BLE_CHAR_COMMAND_UUID   "FFE1"
#define BLE_CHAR_TELEMETRY_UUID "FFE2"

// Command bytes
#define CMD_ARM                 0x01
#define CMD_DISARM              0x02
#define CMD_SET_MODE            0x10
#define CMD_SET_HEADING         0x20
#define CMD_SET_ALTITUDE        0x21
#define CMD_SET_THROTTLE        0x22
#define CMD_SET_PID             0x30
#define CMD_SET_MIXER           0x40

// =============================================================================
// FAILSAFE CONFIGURATION
// =============================================================================

#define FAILSAFE_TIMEOUT_MS     1000    // BLE disconnect timeout
#define FAILSAFE_LOW_BATTERY_V  10.5f   // For 3S LiPo (3.5V/cell)

// =============================================================================
// BATTERY MONITORING
// =============================================================================

// Voltage divider: 10k / 3.3k gives ratio of ~4.03
// For 4S LiPo (16.8V max): 16.8 / 4.03 = 4.17V (within 3.3V ADC range)
#define VBAT_DIVIDER_RATIO      4.03f
#define VBAT_ADC_RESOLUTION     4095    // 12-bit ADC
#define VBAT_REF_VOLTAGE        3.3f

#endif // CONFIG_H
