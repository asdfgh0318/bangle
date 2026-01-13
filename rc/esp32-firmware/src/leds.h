#ifndef LEDS_H
#define LEDS_H

#include <Arduino.h>

void leds_init(int pin, int count);
void leds_set_brightness(uint8_t brightness);
void leds_emotion(uint8_t bpm);
void leds_heartbeat(uint8_t bpm);
void leds_off();

#endif
