#ifndef MOTOR_H
#define MOTOR_H

#include <Arduino.h>

void motor_init(int a1, int a2, int b1, int b2);
void motor_drive(int8_t throttle, int8_t steering);
void motor_stop();

#endif
