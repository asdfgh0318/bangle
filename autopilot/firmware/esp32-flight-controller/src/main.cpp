/**
 * Bangle.js Autopilot - ESP32 Flight Controller
 *
 * Main entry point for the flight controller firmware.
 *
 * Architecture:
 *   - IMU read at 1kHz
 *   - AHRS (attitude estimation) at 1kHz
 *   - Control loops at 400Hz
 *   - BLE communication asynchronous
 *   - Telemetry at 20Hz
 */

#include <Arduino.h>
#include <Wire.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#include "config.h"
#include "imu.h"
#include "ahrs.h"
#include "pid.h"
#include "mixer.h"
#include "pwm_output.h"
#include "ble_comms.h"
#include "failsafe.h"

// Task handles for dual-core operation
TaskHandle_t imuTaskHandle = NULL;
TaskHandle_t controlTaskHandle = NULL;

// Global state
volatile bool armed = false;
volatile uint8_t flightMode = MODE_DISARMED;

// Timing
unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL_MS = 50; // 20Hz

void setup() {
    Serial.begin(115200);
    Serial.println("\n=== Bangle.js Autopilot ===");
    Serial.println("ESP32 Flight Controller v0.1");

    // Initialize I2C
    Wire.begin(PIN_SDA, PIN_SCL);
    Wire.setClock(400000); // 400kHz I2C

    // Initialize subsystems
    Serial.println("Initializing IMU...");
    if (!imu_init()) {
        Serial.println("ERROR: IMU initialization failed!");
        while (1) { delay(100); } // Halt
    }

    Serial.println("Initializing AHRS...");
    ahrs_init();

    Serial.println("Initializing PID controllers...");
    pid_init();

    Serial.println("Initializing mixer...");
    mixer_init(MIXER_TYPE_DEFAULT);

    Serial.println("Initializing PWM outputs...");
    pwm_init();

    Serial.println("Initializing BLE...");
    ble_init();

    Serial.println("Initializing failsafe...");
    failsafe_init();

    // Create IMU task on Core 1 (high priority, time-critical)
    xTaskCreatePinnedToCore(
        imuTask,           // Task function
        "IMU",             // Name
        4096,              // Stack size
        NULL,              // Parameters
        2,                 // Priority (higher = more important)
        &imuTaskHandle,    // Task handle
        1                  // Core 1
    );

    // Create control task on Core 1
    xTaskCreatePinnedToCore(
        controlTask,
        "Control",
        4096,
        NULL,
        1,                 // Lower priority than IMU
        &controlTaskHandle,
        1
    );

    Serial.println("=== Initialization complete ===\n");
}

void loop() {
    // Main loop runs on Core 0, handles non-time-critical tasks

    // Process BLE communications
    ble_update();

    // Check failsafe conditions
    failsafe_update();

    // Send telemetry at fixed rate
    unsigned long now = millis();
    if (now - lastTelemetryTime >= TELEMETRY_INTERVAL_MS) {
        lastTelemetryTime = now;
        ble_send_telemetry();
    }

    // Small delay to prevent watchdog issues
    delay(1);
}

/**
 * IMU reading task - runs at 1kHz on Core 1
 */
void imuTask(void *pvParameters) {
    TickType_t xLastWakeTime = xTaskGetTickCount();
    const TickType_t xFrequency = pdMS_TO_TICKS(1); // 1ms = 1kHz

    while (true) {
        // Read IMU sensors
        imu_update();

        // Update attitude estimation
        ahrs_update(imu_get_gyro(), imu_get_accel(), 0.001f); // 1ms dt

        // Maintain precise timing
        vTaskDelayUntil(&xLastWakeTime, xFrequency);
    }
}

/**
 * Control loop task - runs at 400Hz on Core 1
 */
void controlTask(void *pvParameters) {
    TickType_t xLastWakeTime = xTaskGetTickCount();
    const TickType_t xFrequency = pdMS_TO_TICKS(2); // 2.5ms = 400Hz

    while (true) {
        if (armed && flightMode != MODE_DISARMED) {
            // Get current attitude
            float roll, pitch, yaw;
            ahrs_get_euler(&roll, &pitch, &yaw);

            // Get rate (gyro) data
            Vector3f gyro = imu_get_gyro();

            // Run PID controllers
            float rollOut, pitchOut, yawOut;
            pid_update(roll, pitch, yaw, gyro.x, gyro.y, gyro.z,
                      &rollOut, &pitchOut, &yawOut);

            // Apply mixer to get motor/servo outputs
            float outputs[MAX_PWM_CHANNELS];
            mixer_apply(rollOut, pitchOut, yawOut, get_throttle(), outputs);

            // Write to PWM outputs
            pwm_write_all(outputs);
        } else {
            // Disarmed - set all outputs to safe values
            pwm_disarm();
        }

        vTaskDelayUntil(&xLastWakeTime, xFrequency);
    }
}
