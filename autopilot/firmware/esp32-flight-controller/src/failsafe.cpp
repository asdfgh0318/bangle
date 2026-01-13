/**
 * Failsafe implementation
 */

#include "failsafe.h"
#include "config.h"
#include "ble_comms.h"
#include "pwm_output.h"
#include <Arduino.h>

// External state
extern volatile bool armed;
extern volatile uint8_t flightMode;

// Failsafe state
static bool failsafeActive = false;
static uint8_t failsafeReason = 0;

// Battery voltage (TODO: read from ADC)
static float batteryVoltage = 12.0f;

void failsafe_init() {
    failsafeActive = false;
    failsafeReason = 0;
}

void failsafe_update() {
    bool shouldTrigger = false;
    uint8_t reason = 0;

    // Check BLE connection
    if (!ble_is_connected() && armed) {
        shouldTrigger = true;
        reason = 1;
    }

    // Check command timeout
    unsigned long cmdAge = ble_get_last_command_age();
    if (cmdAge > FAILSAFE_TIMEOUT_MS && armed) {
        shouldTrigger = true;
        reason = 2;
    }

    // Check battery voltage
    // TODO: Actually read from ADC
    if (batteryVoltage < FAILSAFE_LOW_BATTERY_V && armed) {
        shouldTrigger = true;
        reason = 3;
    }

    // Handle failsafe trigger
    if (shouldTrigger && !failsafeActive) {
        failsafeActive = true;
        failsafeReason = reason;

        Serial.printf("FAILSAFE TRIGGERED! Reason: %d\n", reason);

        // Take protective action
        switch (mixer_get_type()) {
            case MIXER_QUAD_X:
            case MIXER_QUAD_PLUS:
                // Multirotors: cut throttle immediately
                armed = false;
                pwm_disarm();
                break;

            case MIXER_FIXED_WING:
                // Fixed wing: set neutral controls and low throttle
                // This gives a chance for glide recovery
                set_throttle(0.0f);
                pwm_neutral();
                break;

            case MIXER_ROVER_DIFF:
            case MIXER_ROVER_CAR:
            case MIXER_BOAT:
                // Ground/water vehicles: stop motors
                armed = false;
                pwm_disarm();
                break;

            default:
                armed = false;
                pwm_disarm();
                break;
        }
    }

    // Check for failsafe recovery
    if (failsafeActive && ble_is_connected() && cmdAge < 100) {
        // Connection restored and receiving commands
        // Don't auto-recover - require manual re-arm
        failsafeActive = false;
        failsafeReason = 0;
        Serial.println("Failsafe cleared - manual re-arm required");
    }
}

bool failsafe_is_active() {
    return failsafeActive;
}

uint8_t failsafe_get_reason() {
    return failsafeReason;
}

// Helper to get mixer type (defined in mixer.cpp)
extern MixerType mixer_get_type();
