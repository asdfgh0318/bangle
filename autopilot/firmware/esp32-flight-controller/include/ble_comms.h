/**
 * BLE Communications with Bangle.js
 */

#ifndef BLE_COMMS_H
#define BLE_COMMS_H

#include <stdint.h>

/**
 * Initialize BLE server
 */
void ble_init();

/**
 * Process BLE events (call from main loop)
 */
void ble_update();

/**
 * Send telemetry packet to connected device
 */
void ble_send_telemetry();

/**
 * Check if a device is connected
 */
bool ble_is_connected();

/**
 * Get time since last command received (ms)
 */
unsigned long ble_get_last_command_age();

#endif // BLE_COMMS_H
