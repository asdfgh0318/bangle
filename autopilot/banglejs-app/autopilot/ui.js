/**
 * UI Module
 *
 * Draws the watch display
 */

var SCREEN_W = 176;
var SCREEN_H = 176;

/**
 * Draw the main display
 */
exports.draw = function(state, MODE_NAMES) {
  g.clear();

  // Background color based on state
  if (!state.connected) {
    g.setBgColor(0.2, 0.2, 0.2); // Dark gray
  } else if (state.failsafe) {
    g.setBgColor(0.5, 0, 0); // Red
  } else if (state.armed) {
    g.setBgColor(0, 0.3, 0); // Green
  } else {
    g.setBgColor(0, 0, 0); // Black
  }
  g.clearRect(0, 0, SCREEN_W, SCREEN_H);

  g.setColor(1, 1, 1);

  // Top bar - connection status and battery
  g.setFont("6x8", 1);
  if (state.connected) {
    g.drawString("BLE OK", 5, 5);
  } else {
    g.drawString("NO LINK", 5, 5);
  }
  g.drawString(state.battery.toFixed(1) + "V", 130, 5);

  // GPS status
  if (state.gps.fix) {
    g.drawString("GPS:" + state.gps.satellites, 70, 5);
  } else {
    g.drawString("NO GPS", 70, 5);
  }

  // Mode display (large)
  g.setFont("6x8", 2);
  var modeName = MODE_NAMES[state.mode] || "???";
  var modeW = g.stringWidth(modeName);
  g.drawString(modeName, (SCREEN_W - modeW) / 2, 25);

  // Attitude indicator (artificial horizon)
  drawHorizon(state.roll, state.pitch);

  // Heading
  g.setFont("6x8", 1);
  g.drawString("HDG " + Math.round(state.heading) + "°", 5, 120);

  // Altitude
  g.drawString("ALT " + state.altitude + "m", 100, 120);

  // Throttle bar
  g.drawString("THR", 5, 140);
  g.drawRect(30, 138, 80, 148);
  g.fillRect(30, 138, 30 + state.throttle * 0.5, 148);

  // Bottom status
  if (state.armed) {
    g.setColor(0, 1, 0);
    g.drawString("ARMED", 100, 140);
  } else {
    g.setColor(1, 0.5, 0);
    g.drawString("DISARMED", 100, 140);
  }

  // Distance to waypoint/home
  g.setColor(1, 1, 1);
  if (state.mode === 7 && state.home) { // RTH
    // Calculate distance to home
    var d = calcDistance(state.gps.lat, state.gps.lon, state.home.lat, state.home.lon);
    g.drawString("HOME:" + Math.round(d) + "m", 5, 160);
  }

  g.flip();
};

/**
 * Draw artificial horizon
 */
function drawHorizon(roll, pitch) {
  var cx = SCREEN_W / 2;
  var cy = 75;
  var radius = 35;

  // Clamp values
  roll = Math.max(-45, Math.min(45, roll));
  pitch = Math.max(-30, Math.min(30, pitch));

  // Draw circle outline
  g.setColor(0.5, 0.5, 0.5);
  g.drawCircle(cx, cy, radius);

  // Calculate horizon line based on roll and pitch
  var rollRad = roll * Math.PI / 180;
  var pitchOffset = pitch * radius / 30;

  var x1 = cx - Math.cos(rollRad) * radius;
  var y1 = cy - Math.sin(rollRad) * radius + pitchOffset;
  var x2 = cx + Math.cos(rollRad) * radius;
  var y2 = cy + Math.sin(rollRad) * radius + pitchOffset;

  // Draw sky/ground split
  g.setColor(0.3, 0.5, 0.8); // Sky blue
  // Simple approximation - fill above line
  g.fillRect(cx - radius, cy - radius, cx + radius, cy + pitchOffset);

  g.setColor(0.5, 0.3, 0.1); // Ground brown
  g.fillRect(cx - radius, cy + pitchOffset, cx + radius, cy + radius);

  // Draw horizon line
  g.setColor(1, 1, 1);
  g.drawLine(x1, y1, x2, y2);

  // Draw center marker
  g.setColor(1, 1, 0);
  g.drawLine(cx - 10, cy, cx - 5, cy);
  g.drawLine(cx + 5, cy, cx + 10, cy);
  g.fillCircle(cx, cy, 2);
}

/**
 * Calculate distance (simplified)
 */
function calcDistance(lat1, lon1, lat2, lon2) {
  var R = 6371000;
  var dLat = (lat2 - lat1) * Math.PI / 180;
  var dLon = (lon2 - lon1) * Math.PI / 180;
  var a = Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
          Math.sin(dLon/2) * Math.sin(dLon/2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
