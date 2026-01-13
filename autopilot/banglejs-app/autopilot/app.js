/**
 * Bangle.js Autopilot - Mission Computer App
 *
 * Controls ESP32 flight controller via BLE
 */

// Load modules
var ble = require("autopilot/ble.js");
var nav = require("autopilot/nav.js");
var ui = require("autopilot/ui.js");

// Flight modes
var MODE = {
  DISARMED: 0,
  MANUAL: 1,
  STABILIZE: 2,
  ALT_HOLD: 3,
  HEADING_HOLD: 4,
  GPS_HOLD: 5,
  AUTO: 6,
  RTH: 7
};

// State
var state = {
  connected: false,
  armed: false,
  mode: MODE.DISARMED,
  throttle: 0,

  // Telemetry from ESP32
  roll: 0,
  pitch: 0,
  heading: 0,
  altitude: 0,
  battery: 0,
  failsafe: false,

  // GPS from Bangle.js
  gps: {
    fix: false,
    lat: 0,
    lon: 0,
    alt: 0,
    speed: 0,
    course: 0,
    satellites: 0
  },

  // Mission
  home: null,
  waypoints: [],
  currentWaypoint: 0
};

// Mode names for display
var MODE_NAMES = [
  "DISARMED",
  "MANUAL",
  "STABILIZE",
  "ALT HOLD",
  "HDG HOLD",
  "GPS HOLD",
  "AUTO",
  "RTH"
];

/**
 * Initialize app
 */
function init() {
  // Clear screen
  g.clear();
  g.setFont("6x8", 2);
  g.drawString("Autopilot", 40, 40);
  g.setFont("6x8", 1);
  g.drawString("Connecting...", 50, 80);
  g.flip();

  // Start GPS
  Bangle.setGPSPower(1, "autopilot");
  Bangle.on('GPS', onGPS);

  // Start BLE connection
  ble.init(onConnected, onDisconnected, onTelemetry);

  // Button handler
  setWatch(onButton, BTN, { repeat: true, edge: "rising" });

  // Update UI periodically
  setInterval(updateUI, 100);

  // Send commands at 10Hz when connected
  setInterval(sendCommands, 100);
}

/**
 * GPS callback
 */
function onGPS(fix) {
  state.gps.fix = fix.fix > 0;
  if (fix.fix > 0) {
    state.gps.lat = fix.lat;
    state.gps.lon = fix.lon;
    state.gps.alt = fix.alt;
    state.gps.speed = fix.speed;
    state.gps.course = fix.course;
    state.gps.satellites = fix.satellites;

    // Set home position if not set and armed
    if (state.armed && !state.home) {
      state.home = { lat: fix.lat, lon: fix.lon, alt: fix.alt };
      Bangle.buzz(100); // Confirm home set
    }
  }
}

/**
 * BLE connected callback
 */
function onConnected() {
  state.connected = true;
  Bangle.buzz(200);
}

/**
 * BLE disconnected callback
 */
function onDisconnected() {
  state.connected = false;
  state.armed = false;
  state.mode = MODE.DISARMED;
}

/**
 * Telemetry received from ESP32
 */
function onTelemetry(data) {
  if (data.length < 12) return;

  // Parse telemetry packet
  state.roll = ((data[0] << 8) | data[1]) / 10;
  if (state.roll > 3276.7) state.roll -= 6553.6; // Handle signed

  state.pitch = ((data[2] << 8) | data[3]) / 10;
  if (state.pitch > 3276.7) state.pitch -= 6553.6;

  state.heading = (data[4] << 8) | data[5];
  state.altitude = (data[6] << 8) | data[7];
  state.battery = data[8] / 10;
  state.armed = data[9] === 1;
  state.mode = data[10];
  state.failsafe = (data[11] & 0x02) !== 0;
}

/**
 * Button press handler
 */
function onButton() {
  if (!state.connected) {
    // Try to reconnect
    ble.connect();
    return;
  }

  // Cycle through modes
  if (!state.armed) {
    // Arm
    ble.sendCommand(0x01); // CMD_ARM
    state.armed = true;
  } else {
    // Cycle mode
    var nextMode = state.mode + 1;
    if (nextMode > MODE.RTH) nextMode = MODE.STABILIZE;
    ble.sendCommand(0x10, [nextMode]); // CMD_SET_MODE
    state.mode = nextMode;
  }

  Bangle.buzz(50);
}

/**
 * Send navigation commands to ESP32
 */
function sendCommands() {
  if (!state.connected || !state.armed) return;

  // Send throttle
  ble.sendCommand(0x22, [Math.round(state.throttle)]);

  // In AUTO mode, calculate bearing to waypoint
  if (state.mode === MODE.AUTO && state.waypoints.length > 0) {
    var wp = state.waypoints[state.currentWaypoint];
    var bearing = nav.bearing(state.gps.lat, state.gps.lon, wp.lat, wp.lon);
    var distance = nav.distance(state.gps.lat, state.gps.lon, wp.lat, wp.lon);

    // Send target heading
    ble.sendCommand(0x20, [bearing >> 8, bearing & 0xFF]);

    // Check if waypoint reached
    if (distance < 10) { // Within 10m
      state.currentWaypoint++;
      if (state.currentWaypoint >= state.waypoints.length) {
        state.currentWaypoint = 0; // Loop or could switch to GPS_HOLD
      }
      Bangle.buzz(100);
    }
  }

  // In RTH mode, navigate to home
  if (state.mode === MODE.RTH && state.home) {
    var bearing = nav.bearing(state.gps.lat, state.gps.lon, state.home.lat, state.home.lon);
    ble.sendCommand(0x20, [bearing >> 8, bearing & 0xFF]);
  }
}

/**
 * Update display
 */
function updateUI() {
  ui.draw(state, MODE_NAMES);
}

/**
 * App cleanup
 */
function cleanup() {
  Bangle.setGPSPower(0, "autopilot");
  ble.disconnect();
}

// Start app
init();

// Handle app exit
E.on('kill', cleanup);
