/**
 * PWM Output implementation using ESP32 LEDC
 */

#include "pwm_output.h"
#include <Arduino.h>

// PWM channel pins
static const int pwmPins[MAX_PWM_CHANNELS] = {
    PIN_PWM1, PIN_PWM2, PIN_PWM3, PIN_PWM4, PIN_PWM5, PIN_PWM6
};

// Convert 0.0-1.0 to microseconds
static uint16_t valueToUs(float value) {
    value = constrain(value, 0.0f, 1.0f);
    return PWM_MIN_US + (uint16_t)(value * (PWM_MAX_US - PWM_MIN_US));
}

// Convert microseconds to duty cycle (for 16-bit resolution at 50Hz)
static uint32_t usToDuty(uint16_t us) {
    // At 50Hz, period = 20000us
    // At 16-bit resolution, max duty = 65535
    // duty = (us / 20000) * 65535
    return (uint32_t)us * 65535 / 20000;
}

void pwm_init() {
    // Configure LEDC channels for PWM output
    for (int i = 0; i < MAX_PWM_CHANNELS; i++) {
        // Configure LEDC channel
        ledcAttach(pwmPins[i], PWM_FREQUENCY, PWM_RESOLUTION);

        // Set initial value to disarmed
        ledcWrite(pwmPins[i], usToDuty(MOTOR_DISARM_US));
    }

    Serial.printf("PWM initialized on pins: %d, %d, %d, %d, %d, %d\n",
                  PIN_PWM1, PIN_PWM2, PIN_PWM3, PIN_PWM4, PIN_PWM5, PIN_PWM6);
}

void pwm_write(int channel, float value) {
    if (channel < 0 || channel >= MAX_PWM_CHANNELS) return;

    uint16_t us = valueToUs(value);
    ledcWrite(pwmPins[channel], usToDuty(us));
}

void pwm_write_all(float *values) {
    for (int i = 0; i < MAX_PWM_CHANNELS; i++) {
        uint16_t us = valueToUs(values[i]);
        ledcWrite(pwmPins[i], usToDuty(us));
    }
}

void pwm_write_us(int channel, uint16_t us) {
    if (channel < 0 || channel >= MAX_PWM_CHANNELS) return;

    us = constrain(us, MOTOR_DISARM_US, PWM_MAX_US);
    ledcWrite(pwmPins[channel], usToDuty(us));
}

void pwm_disarm() {
    for (int i = 0; i < MAX_PWM_CHANNELS; i++) {
        ledcWrite(pwmPins[i], usToDuty(MOTOR_DISARM_US));
    }
}

void pwm_neutral() {
    for (int i = 0; i < MAX_PWM_CHANNELS; i++) {
        ledcWrite(pwmPins[i], usToDuty(PWM_MID_US));
    }
}
