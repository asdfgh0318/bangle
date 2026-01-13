/**
 * LED control with BPM-responsive effects
 */

#include "leds.h"
#include <FastLED.h>

#define MAX_LEDS 16

static CRGB leds[MAX_LEDS];
static int numLeds = 0;
static uint8_t brightness = 128;

// Heartbeat state
static unsigned long lastBeatTime = 0;
static bool beatPhase = false;

void leds_init(int pin, int count) {
    numLeds = min(count, MAX_LEDS);

    // FastLED setup - using GPIO13
    FastLED.addLeds<WS2812B, 13, GRB>(leds, numLeds);
    FastLED.setBrightness(brightness);
    FastLED.clear();
    FastLED.show();
}

void leds_set_brightness(uint8_t b) {
    brightness = b;
    FastLED.setBrightness(brightness);
}

// Get color based on BPM (emotion gradient)
CRGB getBpmColor(uint8_t bpm) {
    // Blue (zen) -> Green (calm) -> Yellow -> Orange -> Red (excited)
    if (bpm < 70) {
        // Blue
        return CRGB(0, 0, 255);
    } else if (bpm < 80) {
        // Blue to Green
        uint8_t t = (bpm - 70) * 25;
        return CRGB(0, t, 255 - t);
    } else if (bpm < 90) {
        // Green
        return CRGB(0, 255, 0);
    } else if (bpm < 100) {
        // Green to Yellow
        uint8_t t = (bpm - 90) * 25;
        return CRGB(t, 255, 0);
    } else if (bpm < 110) {
        // Yellow
        return CRGB(255, 255, 0);
    } else if (bpm < 120) {
        // Yellow to Orange
        uint8_t t = (bpm - 110) * 12;
        return CRGB(255, 255 - t, 0);
    } else if (bpm < 130) {
        // Orange
        return CRGB(255, 128, 0);
    } else {
        // Red
        return CRGB(255, 0, 0);
    }
}

void leds_emotion(uint8_t bpm) {
    CRGB color = getBpmColor(bpm);

    // Fill all LEDs with emotion color
    for (int i = 0; i < numLeds; i++) {
        leds[i] = color;
    }
    FastLED.show();
}

void leds_heartbeat(uint8_t bpm) {
    // Calculate beat interval from BPM
    unsigned long beatInterval = 60000 / bpm; // ms per beat

    unsigned long now = millis();

    // Check if it's time for a new beat
    if (now - lastBeatTime >= beatInterval) {
        lastBeatTime = now;
        beatPhase = true;
    }

    // Calculate fade based on time since beat
    unsigned long elapsed = now - lastBeatTime;
    uint8_t fadeTime = beatInterval / 3; // Fade over 1/3 of beat

    CRGB color = getBpmColor(bpm);

    if (elapsed < fadeTime) {
        // Beat pulse - fade from bright to dim
        uint8_t fade = 255 - (elapsed * 200 / fadeTime);
        color.nscale8(fade);
    } else {
        // Between beats - dim glow
        color.nscale8(55);
    }

    // Apply to all LEDs
    for (int i = 0; i < numLeds; i++) {
        leds[i] = color;
    }
    FastLED.show();
}

void leds_off() {
    FastLED.clear();
    FastLED.show();
}
