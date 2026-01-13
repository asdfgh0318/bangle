/**
 * BLE Communication Module
 *
 * Handles connection to ESP32 flight controller
 */

var SERVICE_UUID = "FFE0";
var CHAR_COMMAND_UUID = "FFE1";
var CHAR_TELEMETRY_UUID = "FFE2";

var gatt = null;
var cmdChar = null;
var telemetryChar = null;

var onConnectedCb = null;
var onDisconnectedCb = null;
var onTelemetryCb = null;

var reconnectTimer = null;

/**
 * Initialize BLE module
 */
exports.init = function(onConnected, onDisconnected, onTelemetry) {
  onConnectedCb = onConnected;
  onDisconnectedCb = onDisconnected;
  onTelemetryCb = onTelemetry;

  exports.connect();
};

/**
 * Connect to flight controller
 */
exports.connect = function() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  NRF.requestDevice({
    filters: [{ namePrefix: "BangleAP" }],
    timeout: 5000
  }).then(function(device) {
    return device.gatt.connect();
  }).then(function(g) {
    gatt = g;
    return gatt.getPrimaryService(SERVICE_UUID);
  }).then(function(service) {
    return Promise.all([
      service.getCharacteristic(CHAR_COMMAND_UUID),
      service.getCharacteristic(CHAR_TELEMETRY_UUID)
    ]);
  }).then(function(chars) {
    cmdChar = chars[0];
    telemetryChar = chars[1];

    // Subscribe to telemetry notifications
    return telemetryChar.startNotifications();
  }).then(function() {
    telemetryChar.on('characteristicvaluechanged', function(event) {
      var data = new Uint8Array(event.target.value.buffer);
      if (onTelemetryCb) onTelemetryCb(data);
    });

    if (onConnectedCb) onConnectedCb();
  }).catch(function(err) {
    console.log("BLE error:", err);
    scheduleReconnect();
  });
};

/**
 * Disconnect from flight controller
 */
exports.disconnect = function() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (gatt) {
    gatt.disconnect();
    gatt = null;
    cmdChar = null;
    telemetryChar = null;
  }
};

/**
 * Send command to ESP32
 * @param cmd Command byte
 * @param data Optional data array
 */
exports.sendCommand = function(cmd, data) {
  if (!cmdChar) return;

  var packet;
  if (data) {
    packet = new Uint8Array([cmd].concat(data));
  } else {
    packet = new Uint8Array([cmd]);
  }

  cmdChar.writeValue(packet).catch(function(err) {
    console.log("Send error:", err);
  });
};

/**
 * Check if connected
 */
exports.isConnected = function() {
  return gatt !== null && gatt.connected;
};

/**
 * Schedule reconnection attempt
 */
function scheduleReconnect() {
  if (onDisconnectedCb) onDisconnectedCb();

  reconnectTimer = setTimeout(function() {
    exports.connect();
  }, 3000);
}

// Handle unexpected disconnect
NRF.on('disconnect', function() {
  gatt = null;
  cmdChar = null;
  telemetryChar = null;
  scheduleReconnect();
});
