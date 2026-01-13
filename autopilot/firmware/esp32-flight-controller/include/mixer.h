/**
 * Output Mixer
 *
 * Converts attitude commands to motor/servo outputs
 * for different vehicle types.
 */

#ifndef MIXER_H
#define MIXER_H

#include "config.h"

/**
 * Initialize mixer with specified type
 */
void mixer_init(MixerType type);

/**
 * Set mixer type
 */
void mixer_set_type(MixerType type);

/**
 * Get current mixer type
 */
MixerType mixer_get_type();

/**
 * Apply mixer to convert commands to outputs
 *
 * @param roll Roll command (-1 to 1)
 * @param pitch Pitch command (-1 to 1)
 * @param yaw Yaw command (-1 to 1)
 * @param throttle Throttle (0 to 1)
 * @param outputs Array of output values (0 to 1)
 */
void mixer_apply(float roll, float pitch, float yaw, float throttle, float *outputs);

#endif // MIXER_H
