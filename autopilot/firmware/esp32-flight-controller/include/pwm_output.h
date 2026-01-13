/**
 * PWM Output for servos and ESCs
 */

#ifndef PWM_OUTPUT_H
#define PWM_OUTPUT_H

#include "config.h"

/**
 * Initialize all PWM channels
 */
void pwm_init();

/**
 * Write a single channel
 *
 * @param channel Channel number (0-5)
 * @param value Normalized value (0.0 to 1.0)
 */
void pwm_write(int channel, float value);

/**
 * Write all channels
 *
 * @param values Array of normalized values (0.0 to 1.0)
 */
void pwm_write_all(float *values);

/**
 * Write microseconds directly to a channel
 *
 * @param channel Channel number (0-5)
 * @param us Pulse width in microseconds
 */
void pwm_write_us(int channel, uint16_t us);

/**
 * Set all outputs to disarmed/safe values
 */
void pwm_disarm();

/**
 * Set all outputs to neutral (mid position)
 */
void pwm_neutral();

#endif // PWM_OUTPUT_H
