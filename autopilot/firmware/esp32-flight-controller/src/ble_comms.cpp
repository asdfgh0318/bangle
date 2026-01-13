/**
 * BLE Communications implementation
 */

#include "ble_comms.h"
#include "config.h"
#include "pid.h"
#include "mixer.h"
#include "ahrs.h"
#include "imu.h"
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

// External state (from main.cpp)
extern volatile bool armed;
extern volatile uint8_t flightMode;

// BLE objects
static BLEServer *pServer = nullptr;
static BLECharacteristic *pCommandChar = nullptr;
static BLECharacteristic *pTelemetryChar = nullptr;

// Connection state
static bool deviceConnected = false;
static bool oldDeviceConnected = false;
static unsigned long lastCommandTime = 0;

// Server callbacks
class ServerCallbacks : public BLEServerCallbacks {
    void onConnect(BLEServer *pServer) {
        deviceConnected = true;
        Serial.println("BLE: Device connected");
    }

    void onDisconnect(BLEServer *pServer) {
        deviceConnected = false;
        Serial.println("BLE: Device disconnected");
    }
};

// Command characteristic callbacks
class CommandCallbacks : public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pCharacteristic) {
        std::string value = pCharacteristic->getValue();
        if (value.length() > 0) {
            lastCommandTime = millis();
            processCommand((uint8_t*)value.data(), value.length());
        }
    }

    void processCommand(uint8_t *data, size_t len) {
        if (len < 1) return;

        uint8_t cmd = data[0];

        switch (cmd) {
            case CMD_ARM:
                if (!armed) {
                    armed = true;
                    pid_reset();
                    Serial.println("ARMED");
                }
                break;

            case CMD_DISARM:
                armed = false;
                flightMode = MODE_DISARMED;
                Serial.println("DISARMED");
                break;

            case CMD_SET_MODE:
                if (len >= 2) {
                    flightMode = data[1];
                    Serial.printf("Mode set to: %d\n", flightMode);
                }
                break;

            case CMD_SET_HEADING:
                if (len >= 3) {
                    uint16_t heading = (data[1] << 8) | data[2];
                    // TODO: Use heading for navigation
                    Serial.printf("Target heading: %d\n", heading);
                }
                break;

            case CMD_SET_ALTITUDE:
                if (len >= 3) {
                    int16_t altitude = (data[1] << 8) | data[2];
                    // TODO: Use altitude for alt-hold
                    Serial.printf("Target altitude: %d m\n", altitude);
                }
                break;

            case CMD_SET_THROTTLE:
                if (len >= 2) {
                    float throttle = data[1] / 100.0f;
                    set_throttle(throttle);
                    Serial.printf("Throttle: %.0f%%\n", throttle * 100);
                }
                break;

            case CMD_SET_PID:
                if (len >= 5) {
                    uint8_t axis = data[1];
                    float p = data[2] / 10.0f;
                    float i = data[3] / 100.0f;
                    float d = data[4] / 100.0f;
                    pid_set_gains(axis, p, i, d);
                    Serial.printf("PID axis %d: P=%.1f I=%.2f D=%.2f\n", axis, p, i, d);
                }
                break;

            case CMD_SET_MIXER:
                if (len >= 2) {
                    MixerType type = (MixerType)data[1];
                    mixer_set_type(type);
                    Serial.printf("Mixer set to: %d\n", type);
                }
                break;

            default:
                Serial.printf("Unknown command: 0x%02X\n", cmd);
                break;
        }
    }
};

void ble_init() {
    BLEDevice::init(BLE_DEVICE_NAME);

    // Create server
    pServer = BLEDevice::createServer();
    pServer->setCallbacks(new ServerCallbacks());

    // Create service
    BLEService *pService = pServer->createService(BLE_SERVICE_UUID);

    // Command characteristic (write)
    pCommandChar = pService->createCharacteristic(
        BLE_CHAR_COMMAND_UUID,
        BLECharacteristic::PROPERTY_WRITE
    );
    pCommandChar->setCallbacks(new CommandCallbacks());

    // Telemetry characteristic (notify)
    pTelemetryChar = pService->createCharacteristic(
        BLE_CHAR_TELEMETRY_UUID,
        BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY
    );
    pTelemetryChar->addDescriptor(new BLE2902());

    // Start service
    pService->start();

    // Start advertising
    BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
    pAdvertising->addServiceUUID(BLE_SERVICE_UUID);
    pAdvertising->setScanResponse(true);
    pAdvertising->setMinPreferred(0x06);
    BLEDevice::startAdvertising();

    Serial.println("BLE server started, advertising...");
}

void ble_update() {
    // Handle reconnection
    if (!deviceConnected && oldDeviceConnected) {
        delay(500); // Give BLE stack time to clean up
        pServer->startAdvertising();
        Serial.println("BLE: Restarting advertising");
        oldDeviceConnected = deviceConnected;
    }

    if (deviceConnected && !oldDeviceConnected) {
        oldDeviceConnected = deviceConnected;
    }
}

void ble_send_telemetry() {
    if (!deviceConnected) return;

    // Build telemetry packet
    uint8_t packet[12];

    // Get attitude
    float roll, pitch, yaw;
    ahrs_get_euler(&roll, &pitch, &yaw);

    // Roll (int16, degrees * 10)
    int16_t rollInt = (int16_t)(roll * 10);
    packet[0] = rollInt >> 8;
    packet[1] = rollInt & 0xFF;

    // Pitch (int16, degrees * 10)
    int16_t pitchInt = (int16_t)(pitch * 10);
    packet[2] = pitchInt >> 8;
    packet[3] = pitchInt & 0xFF;

    // Heading (uint16, degrees)
    uint16_t headingInt = (uint16_t)((yaw < 0) ? yaw + 360 : yaw);
    packet[4] = headingInt >> 8;
    packet[5] = headingInt & 0xFF;

    // Altitude (int16, meters) - TODO: from barometer
    int16_t altitude = 0;
    packet[6] = altitude >> 8;
    packet[7] = altitude & 0xFF;

    // Battery voltage (uint8, volts * 10) - TODO: from ADC
    packet[8] = 120; // 12.0V placeholder

    // Armed status
    packet[9] = armed ? 1 : 0;

    // Flight mode
    packet[10] = flightMode;

    // Flags
    uint8_t flags = 0;
    // Bit 0: GPS fix (from Bangle.js, not used here)
    // Bit 1: Failsafe active
    // Bit 2: Low battery
    packet[11] = flags;

    // Send via BLE notify
    pTelemetryChar->setValue(packet, sizeof(packet));
    pTelemetryChar->notify();
}

bool ble_is_connected() {
    return deviceConnected;
}

unsigned long ble_get_last_command_age() {
    if (lastCommandTime == 0) return 0xFFFFFFFF;
    return millis() - lastCommandTime;
}
