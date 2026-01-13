/**
 * PID Controllers for attitude stabilization
 */

#ifndef PID_H
#define PID_H

/**
 * Initialize all PID controllers with default gains
 */
void pid_init();

/**
 * Update PID controllers with current attitude and rates
 *
 * @param roll Current roll angle (degrees)
 * @param pitch Current pitch angle (degrees)
 * @param yaw Current yaw angle (degrees)
 * @param rollRate Current roll rate (rad/s)
 * @param pitchRate Current pitch rate (rad/s)
 * @param yawRate Current yaw rate (rad/s)
 * @param rollOut Output roll command
 * @param pitchOut Output pitch command
 * @param yawOut Output yaw command
 */
void pid_update(float roll, float pitch, float yaw,
                float rollRate, float pitchRate, float yawRate,
                float *rollOut, float *pitchOut, float *yawOut);

/**
 * Set target angles for stabilization
 */
void pid_set_target(float targetRoll, float targetPitch, float targetYaw);

/**
 * Set PID gains for a specific axis
 * @param axis 0=roll, 1=pitch, 2=yaw
 * @param p Proportional gain
 * @param i Integral gain
 * @param d Derivative gain
 */
void pid_set_gains(int axis, float p, float i, float d);

/**
 * Reset all PID integrators
 */
void pid_reset();

/**
 * Get current throttle value (0-1)
 */
float get_throttle();

/**
 * Set throttle value (0-1)
 */
void set_throttle(float throttle);

#endif // PID_H
