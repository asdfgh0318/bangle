/**
 * Failsafe System
 *
 * Monitors for fault conditions and takes protective action
 */

#ifndef FAILSAFE_H
#define FAILSAFE_H

/**
 * Initialize failsafe system
 */
void failsafe_init();

/**
 * Update failsafe checks (call from main loop)
 */
void failsafe_update();

/**
 * Check if failsafe is currently active
 */
bool failsafe_is_active();

/**
 * Get failsafe reason code
 * 0 = no failsafe
 * 1 = BLE disconnected
 * 2 = Command timeout
 * 3 = Low battery
 * 4 = IMU failure
 */
uint8_t failsafe_get_reason();

#endif // FAILSAFE_H
