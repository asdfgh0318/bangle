/**
 * IMU (Inertial Measurement Unit) interface
 */

#ifndef IMU_H
#define IMU_H

#include <Arduino.h>

// 3D vector structure
struct Vector3f {
    float x;
    float y;
    float z;
};

/**
 * Initialize the IMU (MPU6050)
 * @return true if successful
 */
bool imu_init();

/**
 * Read latest sensor data from IMU
 * Should be called at 1kHz
 */
void imu_update();

/**
 * Get gyroscope data in rad/s
 */
Vector3f imu_get_gyro();

/**
 * Get accelerometer data in m/s^2
 */
Vector3f imu_get_accel();

/**
 * Get IMU temperature in Celsius
 */
float imu_get_temperature();

/**
 * Calibrate gyroscope bias (must be stationary!)
 */
void imu_calibrate_gyro();

#endif // IMU_H
