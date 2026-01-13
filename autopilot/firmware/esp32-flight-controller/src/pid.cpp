/**
 * PID Controller implementation
 *
 * Uses cascaded PID: outer loop (angle) feeds into inner loop (rate)
 */

#include "pid.h"
#include "config.h"
#include <Arduino.h>

// PID state structure
struct PIDState {
    float kP, kI, kD;
    float integral;
    float prevError;
    float outputLimit;
};

// Rate PIDs (inner loop)
static PIDState rollRatePID;
static PIDState pitchRatePID;
static PIDState yawRatePID;

// Angle PIDs (outer loop)
static PIDState rollAnglePID;
static PIDState pitchAnglePID;

// Targets
static float targetRoll = 0.0f;
static float targetPitch = 0.0f;
static float targetYawRate = 0.0f; // Yaw is rate-controlled

// Throttle
static float throttle = 0.0f;

// Helper function to compute PID output
static float computePID(PIDState *pid, float error, float dt) {
    // Proportional
    float pTerm = pid->kP * error;

    // Integral with anti-windup
    pid->integral += error * dt;
    float maxIntegral = pid->outputLimit / (pid->kI + 0.001f);
    pid->integral = constrain(pid->integral, -maxIntegral, maxIntegral);
    float iTerm = pid->kI * pid->integral;

    // Derivative (on error)
    float dTerm = 0.0f;
    if (dt > 0) {
        dTerm = pid->kD * (error - pid->prevError) / dt;
    }
    pid->prevError = error;

    // Sum and limit output
    float output = pTerm + iTerm + dTerm;
    return constrain(output, -pid->outputLimit, pid->outputLimit);
}

void pid_init() {
    // Initialize rate PIDs
    rollRatePID = {PID_ROLL_RATE_P, PID_ROLL_RATE_I, PID_ROLL_RATE_D, 0, 0, PID_OUTPUT_LIMIT};
    pitchRatePID = {PID_PITCH_RATE_P, PID_PITCH_RATE_I, PID_PITCH_RATE_D, 0, 0, PID_OUTPUT_LIMIT};
    yawRatePID = {PID_YAW_RATE_P, PID_YAW_RATE_I, PID_YAW_RATE_D, 0, 0, PID_OUTPUT_LIMIT};

    // Initialize angle PIDs (P-only for simplicity)
    rollAnglePID = {PID_ROLL_ANGLE_P, 0, 0, 0, 0, 500.0f};
    pitchAnglePID = {PID_PITCH_ANGLE_P, 0, 0, 0, 0, 500.0f};
}

void pid_update(float roll, float pitch, float yaw,
                float rollRate, float pitchRate, float yawRate,
                float *rollOut, float *pitchOut, float *yawOut) {

    const float dt = 0.0025f; // 400Hz = 2.5ms

    // Outer loop: angle to rate setpoint
    float targetRollRate = computePID(&rollAnglePID, targetRoll - roll, dt);
    float targetPitchRate = computePID(&pitchAnglePID, targetPitch - pitch, dt);

    // Convert target rates from deg/s to rad/s
    targetRollRate *= 0.0174533f;
    targetPitchRate *= 0.0174533f;

    // Inner loop: rate control
    *rollOut = computePID(&rollRatePID, targetRollRate - rollRate, dt);
    *pitchOut = computePID(&pitchRatePID, targetPitchRate - pitchRate, dt);
    *yawOut = computePID(&yawRatePID, targetYawRate - yawRate, dt);
}

void pid_set_target(float roll, float pitch, float yaw) {
    targetRoll = constrain(roll, -45.0f, 45.0f);
    targetPitch = constrain(pitch, -45.0f, 45.0f);
    targetYawRate = yaw * 0.0174533f; // Convert to rad/s
}

void pid_set_gains(int axis, float p, float i, float d) {
    PIDState *pid = nullptr;

    switch (axis) {
        case 0: pid = &rollRatePID; break;
        case 1: pid = &pitchRatePID; break;
        case 2: pid = &yawRatePID; break;
        default: return;
    }

    pid->kP = p;
    pid->kI = i;
    pid->kD = d;
    pid->integral = 0; // Reset on gain change
}

void pid_reset() {
    rollRatePID.integral = 0;
    rollRatePID.prevError = 0;
    pitchRatePID.integral = 0;
    pitchRatePID.prevError = 0;
    yawRatePID.integral = 0;
    yawRatePID.prevError = 0;
    rollAnglePID.integral = 0;
    rollAnglePID.prevError = 0;
    pitchAnglePID.integral = 0;
    pitchAnglePID.prevError = 0;
}

float get_throttle() {
    return throttle;
}

void set_throttle(float t) {
    throttle = constrain(t, 0.0f, 1.0f);
}
