/**
 * Bangle RC - ESP32 Robot Firmware
 *
 * Receives control commands from Bangle.js watch via BLE.
 * Controls motors and LEDs based on commands and BPM.
 */

#include <Arduino.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <Preferences.h>

#include "motor.h"
#include "leds.h"

// BLE UUIDs
#define SERVICE_UUID        "FFE0"
#define CHAR_CONTROL_UUID   "FFE1"
#define CHAR_STATUS_UUID    "FFE2"
#define CHAR_CONFIG_UUID    "FFE3"

// Pin definitions
#define PIN_MOTOR_A1    25
#define PIN_MOTOR_A2    26
#define PIN_MOTOR_B1    27
#define PIN_MOTOR_B2    14
#define PIN_LED_DATA    13
#define PIN_BUZZER      12

// BLE objects
BLEServer *pServer = nullptr;
BLECharacteristic *pControlChar = nullptr;
BLECharacteristic *pStatusChar = nullptr;
BLECharacteristic *pConfigChar = nullptr;

// State
bool deviceConnected = false;
unsigned long lastControlTime = 0;

// Control data
int8_t steering = 0;
int8_t throttle = 0;
uint8_t bpm = 75;
uint8_t buttons = 0;

// Config
Preferences prefs;

struct Config {
    uint8_t bpmMode;        // 0=off, 1=speed boost, 2=zen, 3=leds only
    uint8_t ledMode;        // 0=emotion, 1=heartbeat sync
    uint8_t sensitivity;    // 0-100
    uint8_t deadzone;       // 0-50
    uint8_t baselineBpm;    // 60-100
    uint8_t maxBoost;       // 0-100 (percent)
    uint8_t ledBrightness;  // 0-255
    bool invertX;
    bool invertY;
} config;

void loadConfig() {
    prefs.begin("banglerc", true);
    config.bpmMode = prefs.getUChar("bpmMode", 1);
    config.ledMode = prefs.getUChar("ledMode", 0);
    config.sensitivity = prefs.getUChar("sens", 80);
    config.deadzone = prefs.getUChar("deadzone", 10);
    config.baselineBpm = prefs.getUChar("baseBpm", 75);
    config.maxBoost = prefs.getUChar("maxBoost", 20);
    config.ledBrightness = prefs.getUChar("ledBright", 128);
    config.invertX = prefs.getBool("invertX", false);
    config.invertY = prefs.getBool("invertY", false);
    prefs.end();
}

void saveConfig() {
    prefs.begin("banglerc", false);
    prefs.putUChar("bpmMode", config.bpmMode);
    prefs.putUChar("ledMode", config.ledMode);
    prefs.putUChar("sens", config.sensitivity);
    prefs.putUChar("deadzone", config.deadzone);
    prefs.putUChar("baseBpm", config.baselineBpm);
    prefs.putUChar("maxBoost", config.maxBoost);
    prefs.putUChar("ledBright", config.ledBrightness);
    prefs.putBool("invertX", config.invertX);
    prefs.putBool("invertY", config.invertY);
    prefs.end();
}

// Calculate speed multiplier based on BPM mode
float getSpeedMultiplier() {
    if (config.bpmMode == 0) return 1.0f;

    float baseline = config.baselineBpm;
    float current = bpm;
    float maxBoostPct = config.maxBoost / 100.0f;

    if (config.bpmMode == 1) {
        // Speed boost mode: higher BPM = faster
        float boost = (current - baseline) / baseline;
        boost = constrain(boost, -maxBoostPct, maxBoostPct);
        return 1.0f + boost;
    } else if (config.bpmMode == 2) {
        // Zen mode: lower BPM = faster
        float ratio = baseline / current;
        ratio = constrain(ratio, 1.0f - maxBoostPct, 1.0f + maxBoostPct);
        return ratio;
    }

    return 1.0f;
}

class ServerCallbacks : public BLEServerCallbacks {
    void onConnect(BLEServer *server) {
        deviceConnected = true;
        Serial.println("Connected");
    }

    void onDisconnect(BLEServer *server) {
        deviceConnected = false;
        Serial.println("Disconnected");
        // Stop motors on disconnect
        motor_stop();
        // Restart advertising
        server->startAdvertising();
    }
};

class ControlCallbacks : public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pChar) {
        std::string value = pChar->getValue();
        if (value.length() >= 4) {
            steering = (int8_t)value[0];
            throttle = (int8_t)value[1];
            bpm = (uint8_t)value[2];
            buttons = (uint8_t)value[3];
            lastControlTime = millis();

            // Apply inversions
            if (config.invertX) steering = -steering;
            if (config.invertY) throttle = -throttle;

            // Handle button actions
            if (buttons & 0x04) {
                // Honk
                tone(PIN_BUZZER, 800, 100);
            }
        }
    }
};

class ConfigCallbacks : public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pChar) {
        std::string value = pChar->getValue();
        if (value.length() >= 9) {
            config.bpmMode = value[0];
            config.ledMode = value[1];
            config.sensitivity = value[2];
            config.deadzone = value[3];
            config.baselineBpm = value[4];
            config.maxBoost = value[5];
            config.ledBrightness = value[6];
            config.invertX = value[7];
            config.invertY = value[8];
            saveConfig();
            leds_set_brightness(config.ledBrightness);
            Serial.println("Config saved");
        }
    }

    void onRead(BLECharacteristic *pChar) {
        uint8_t data[9] = {
            config.bpmMode,
            config.ledMode,
            config.sensitivity,
            config.deadzone,
            config.baselineBpm,
            config.maxBoost,
            config.ledBrightness,
            (uint8_t)config.invertX,
            (uint8_t)config.invertY
        };
        pChar->setValue(data, 9);
    }
};

void setup() {
    Serial.begin(115200);
    Serial.println("Bangle RC starting...");

    // Load config
    loadConfig();

    // Initialize subsystems
    motor_init(PIN_MOTOR_A1, PIN_MOTOR_A2, PIN_MOTOR_B1, PIN_MOTOR_B2);
    leds_init(PIN_LED_DATA, 8);
    leds_set_brightness(config.ledBrightness);

    pinMode(PIN_BUZZER, OUTPUT);

    // Initialize BLE
    BLEDevice::init("BangleRC");
    pServer = BLEDevice::createServer();
    pServer->setCallbacks(new ServerCallbacks());

    BLEService *pService = pServer->createService(SERVICE_UUID);

    // Control characteristic (write)
    pControlChar = pService->createCharacteristic(
        CHAR_CONTROL_UUID,
        BLECharacteristic::PROPERTY_WRITE |
        BLECharacteristic::PROPERTY_WRITE_NR
    );
    pControlChar->setCallbacks(new ControlCallbacks());

    // Status characteristic (notify)
    pStatusChar = pService->createCharacteristic(
        CHAR_STATUS_UUID,
        BLECharacteristic::PROPERTY_READ |
        BLECharacteristic::PROPERTY_NOTIFY
    );
    pStatusChar->addDescriptor(new BLE2902());

    // Config characteristic (read/write)
    pConfigChar = pService->createCharacteristic(
        CHAR_CONFIG_UUID,
        BLECharacteristic::PROPERTY_READ |
        BLECharacteristic::PROPERTY_WRITE
    );
    pConfigChar->setCallbacks(new ConfigCallbacks());

    pService->start();

    BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
    pAdvertising->addServiceUUID(SERVICE_UUID);
    pAdvertising->start();

    Serial.println("Ready - advertising as 'BangleRC'");
}

void loop() {
    static unsigned long lastStatusTime = 0;
    static unsigned long lastLedTime = 0;

    unsigned long now = millis();

    // Check for control timeout (500ms)
    if (deviceConnected && (now - lastControlTime > 500)) {
        motor_stop();
        steering = 0;
        throttle = 0;
    }

    // Update motors
    if (deviceConnected && (now - lastControlTime < 500)) {
        // Apply deadzone
        int8_t s = steering;
        int8_t t = throttle;

        if (abs(s) < config.deadzone) s = 0;
        if (abs(t) < config.deadzone) t = 0;

        // Apply sensitivity
        float sens = config.sensitivity / 100.0f;
        s = (int8_t)(s * sens);
        t = (int8_t)(t * sens);

        // Apply BPM speed multiplier
        float mult = getSpeedMultiplier();
        t = (int8_t)(t * mult);

        // Check for boost button
        if (buttons & 0x01) {
            t = (int8_t)constrain((int)t * 1.5, -127, 127);
        }

        motor_drive(t, s);
    }

    // Update LEDs (30Hz)
    if (now - lastLedTime >= 33) {
        lastLedTime = now;

        if (config.ledMode == 1) {
            // Heartbeat sync mode
            leds_heartbeat(bpm);
        } else {
            // Emotion color mode
            leds_emotion(bpm);
        }
    }

    // Send status (5Hz)
    if (deviceConnected && (now - lastStatusTime >= 200)) {
        lastStatusTime = now;

        // TODO: Read actual battery voltage
        uint8_t batteryPct = 80;
        uint8_t flags = 0;

        uint8_t status[2] = { batteryPct, flags };
        pStatusChar->setValue(status, 2);
        pStatusChar->notify();
    }
}
