/**
 * IMU implementation using MPU6050
 */

#include "imu.h"
#include "config.h"
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

static Adafruit_MPU6050 mpu;

// Latest sensor readings
static Vector3f gyro = {0, 0, 0};
static Vector3f accel = {0, 0, 0};
static float temperature = 0;

// Gyro bias (calibration)
static Vector3f gyroBias = {0, 0, 0};

bool imu_init() {
    if (!mpu.begin(IMU_I2C_ADDR, &Wire)) {
        return false;
    }

    // Configure ranges
    mpu.setAccelerometerRange(MPU6050_RANGE_4_G);
    mpu.setGyroRange(MPU6050_RANGE_500_DEG);

    // Set sample rate divider for 1kHz
    // MPU6050 internal rate is 8kHz for gyro, divider of 7 gives ~1kHz
    mpu.setFilterBandwidth(MPU6050_BAND_44_HZ);

    // Wait for sensor to stabilize
    delay(100);

    // Auto-calibrate gyro
    imu_calibrate_gyro();

    return true;
}

void imu_update() {
    sensors_event_t a, g, temp;
    mpu.getEvent(&a, &g, &temp);

    // Store accelerometer data (m/s^2)
    accel.x = a.acceleration.x;
    accel.y = a.acceleration.y;
    accel.z = a.acceleration.z;

    // Store gyroscope data (rad/s) with bias correction
    gyro.x = g.gyro.x - gyroBias.x;
    gyro.y = g.gyro.y - gyroBias.y;
    gyro.z = g.gyro.z - gyroBias.z;

    // Store temperature
    temperature = temp.temperature;
}

Vector3f imu_get_gyro() {
    return gyro;
}

Vector3f imu_get_accel() {
    return accel;
}

float imu_get_temperature() {
    return temperature;
}

void imu_calibrate_gyro() {
    Serial.println("Calibrating gyro - keep sensor still...");

    const int samples = 1000;
    float sumX = 0, sumY = 0, sumZ = 0;

    for (int i = 0; i < samples; i++) {
        sensors_event_t a, g, temp;
        mpu.getEvent(&a, &g, &temp);

        sumX += g.gyro.x;
        sumY += g.gyro.y;
        sumZ += g.gyro.z;

        delay(1);
    }

    gyroBias.x = sumX / samples;
    gyroBias.y = sumY / samples;
    gyroBias.z = sumZ / samples;

    Serial.printf("Gyro bias: X=%.4f Y=%.4f Z=%.4f rad/s\n",
                  gyroBias.x, gyroBias.y, gyroBias.z);
}
