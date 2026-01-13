/**
 * AHRS (Attitude and Heading Reference System)
 *
 * Uses Madgwick filter for sensor fusion
 */

#ifndef AHRS_H
#define AHRS_H

#include "imu.h"

/**
 * Initialize AHRS system
 */
void ahrs_init();

/**
 * Update attitude estimate with new sensor data
 *
 * @param gyro Gyroscope data in rad/s
 * @param accel Accelerometer data in m/s^2
 * @param dt Time delta in seconds
 */
void ahrs_update(Vector3f gyro, Vector3f accel, float dt);

/**
 * Get Euler angles (roll, pitch, yaw) in degrees
 */
void ahrs_get_euler(float *roll, float *pitch, float *yaw);

/**
 * Get quaternion representation
 */
void ahrs_get_quaternion(float *q0, float *q1, float *q2, float *q3);

/**
 * Reset attitude to level
 */
void ahrs_reset();

#endif // AHRS_H
