/**
 * Motor control for differential drive robot
 */

#include "motor.h"

static int pinA1, pinA2, pinB1, pinB2;

// PWM channels
#define PWM_FREQ    5000
#define PWM_RES     8

void motor_init(int a1, int a2, int b1, int b2) {
    pinA1 = a1;
    pinA2 = a2;
    pinB1 = b1;
    pinB2 = b2;

    // Setup PWM on all pins
    ledcAttach(pinA1, PWM_FREQ, PWM_RES);
    ledcAttach(pinA2, PWM_FREQ, PWM_RES);
    ledcAttach(pinB1, PWM_FREQ, PWM_RES);
    ledcAttach(pinB2, PWM_FREQ, PWM_RES);

    motor_stop();
}

void motor_drive(int8_t throttle, int8_t steering) {
    // Mix throttle and steering for differential drive
    // throttle: -100 to +100 (back to forward)
    // steering: -100 to +100 (left to right)

    int leftSpeed = throttle + steering;
    int rightSpeed = throttle - steering;

    // Constrain to -100..100
    leftSpeed = constrain(leftSpeed, -100, 100);
    rightSpeed = constrain(rightSpeed, -100, 100);

    // Convert to PWM (0-255)
    int leftPWM = abs(leftSpeed) * 255 / 100;
    int rightPWM = abs(rightSpeed) * 255 / 100;

    // Left motor
    if (leftSpeed > 0) {
        ledcWrite(pinA1, leftPWM);
        ledcWrite(pinA2, 0);
    } else if (leftSpeed < 0) {
        ledcWrite(pinA1, 0);
        ledcWrite(pinA2, leftPWM);
    } else {
        ledcWrite(pinA1, 0);
        ledcWrite(pinA2, 0);
    }

    // Right motor
    if (rightSpeed > 0) {
        ledcWrite(pinB1, rightPWM);
        ledcWrite(pinB2, 0);
    } else if (rightSpeed < 0) {
        ledcWrite(pinB1, 0);
        ledcWrite(pinB2, rightPWM);
    } else {
        ledcWrite(pinB1, 0);
        ledcWrite(pinB2, 0);
    }
}

void motor_stop() {
    ledcWrite(pinA1, 0);
    ledcWrite(pinA2, 0);
    ledcWrite(pinB1, 0);
    ledcWrite(pinB2, 0);
}
