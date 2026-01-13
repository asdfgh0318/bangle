/**
 * Bangle RC - Watch Controller App
 *
 * Control robots with tilt, touch, gestures, and heart rate
 */

var SERVICE_UUID = "FFE0";
var CHAR_CONTROL = "FFE1";
var CHAR_STATUS = "FFE2";

// State
var gatt = null;
var controlChar = null;
var connected = false;

var steering = 0;
var throttle = 0;
var bpm = 75;
var buttons = 0;

var mode = "tilt"; // "tilt" or "touch"
var touchX = 0, touchY = 0;

// Gesture detection
var lastShake = 0;
var lastTap = 0;
var boostCooldown = 0;

// HRM
var hrmEnabled = false;

/**
 * Initialize app
 */
function init() {
    g.clear();
    drawUI();

    // Enable accelerometer
    Bangle.on('accel', onAccel);

    // Enable HRM
    Bangle.setHRMPower(1, "banglerc");
    Bangle.on('HRM', onHRM);
    hrmEnabled = true;

    // Touch events
    Bangle.on('touch', onTouch);
    Bangle.on('drag', onDrag);

    // Button
    setWatch(onButton, BTN, { repeat: true, edge: "rising" });

    // Connect to robot
    connect();

    // Send control at 20Hz
    setInterval(sendControl, 50);

    // Update UI at 10Hz
    setInterval(drawUI, 100);
}

/**
 * Connect to robot via BLE
 */
function connect() {
    g.clear();
    g.setFont("6x8", 2);
    g.drawString("Connecting...", 30, 80);
    g.flip();

    NRF.requestDevice({
        filters: [{ namePrefix: "BangleRC" }],
        timeout: 10000
    }).then(function(device) {
        return device.gatt.connect();
    }).then(function(g) {
        gatt = g;
        return gatt.getPrimaryService(SERVICE_UUID);
    }).then(function(service) {
        return service.getCharacteristic(CHAR_CONTROL);
    }).then(function(char) {
        controlChar = char;
        connected = true;
        Bangle.buzz(200);
    }).catch(function(err) {
        console.log("Connect failed:", err);
        setTimeout(connect, 3000);
    });
}

/**
 * Accelerometer handler - tilt control + gestures
 */
function onAccel(data) {
    if (mode === "tilt") {
        // Map accelerometer to steering/throttle
        // X axis = roll (steering), Y axis = pitch (throttle)
        steering = Math.round(data.x * 100);
        throttle = Math.round(-data.y * 100);

        // Clamp
        steering = Math.max(-100, Math.min(100, steering));
        throttle = Math.max(-100, Math.min(100, throttle));
    }

    // Shake detection
    var mag = Math.sqrt(data.x*data.x + data.y*data.y + data.z*data.z);
    if (mag > 2.0) {
        var now = Date.now();
        if (now - lastShake > 500) {
            lastShake = now;
            onShake();
        }
    }
}

/**
 * Shake gesture - honk
 */
function onShake() {
    var now = Date.now();

    // Check for shake + tap combo (nitro boost)
    if (now - lastTap < 300 && now > boostCooldown) {
        // Nitro boost!
        buttons |= 0x01;
        boostCooldown = now + 3000;
        Bangle.buzz(100);
        setTimeout(function() { buttons &= ~0x01; }, 500);
    } else {
        // Just honk
        buttons |= 0x04;
        Bangle.buzz(50);
        setTimeout(function() { buttons &= ~0x04; }, 100);
    }
}

/**
 * HRM handler
 */
function onHRM(data) {
    if (data.confidence > 50) {
        bpm = data.bpm;
    }
}

/**
 * Touch handler
 */
function onTouch(button, xy) {
    lastTap = Date.now();

    // Double-tap detection for lights
    // (Simple implementation)
    if (xy && xy.y > 140) {
        // Bottom of screen - toggle lights
        buttons ^= 0x08;
        Bangle.buzz(30);
    }
}

/**
 * Drag handler - touch joystick
 */
function onDrag(e) {
    if (mode === "touch") {
        // Center of screen is 88,88
        touchX = (e.x - 88) / 88;
        touchY = (e.y - 88) / 88;

        steering = Math.round(touchX * 100);
        throttle = Math.round(-touchY * 100);

        steering = Math.max(-100, Math.min(100, steering));
        throttle = Math.max(-100, Math.min(100, throttle));
    }
}

/**
 * Button handler - toggle mode
 */
function onButton() {
    if (!connected) {
        connect();
        return;
    }

    mode = (mode === "tilt") ? "touch" : "tilt";
    Bangle.buzz(50);
}

/**
 * Send control packet to robot
 */
function sendControl() {
    if (!connected || !controlChar) return;

    var packet = new Uint8Array([
        steering & 0xFF,
        throttle & 0xFF,
        bpm,
        buttons
    ]);

    controlChar.writeValue(packet).catch(function(err) {
        console.log("Send error:", err);
        connected = false;
        setTimeout(connect, 1000);
    });
}

/**
 * Draw UI
 */
function drawUI() {
    g.clear();

    // Background
    g.setColor(0, 0, 0);
    g.fillRect(0, 0, 176, 176);

    g.setColor(1, 1, 1);

    // Connection status
    g.setFont("6x8", 1);
    if (connected) {
        g.setColor(0, 1, 0);
        g.drawString("CONNECTED", 55, 5);
    } else {
        g.setColor(1, 0, 0);
        g.drawString("DISCONNECTED", 45, 5);
    }

    // Mode
    g.setColor(1, 1, 1);
    g.setFont("6x8", 2);
    g.drawString(mode.toUpperCase(), 60, 20);

    // Joystick visualization
    var cx = 88, cy = 80;
    var jx = cx + steering * 0.4;
    var jy = cy - throttle * 0.4;

    g.setColor(0.3, 0.3, 0.3);
    g.drawCircle(cx, cy, 45);
    g.drawLine(cx - 45, cy, cx + 45, cy);
    g.drawLine(cx, cy - 45, cx, cy + 45);

    g.setColor(0, 0.8, 1);
    g.fillCircle(jx, jy, 10);

    // BPM
    g.setColor(1, 0.3, 0.3);
    g.setFont("6x8", 2);
    g.drawString(bpm + " BPM", 55, 135);

    // Boost cooldown indicator
    if (Date.now() < boostCooldown) {
        g.setColor(1, 0.5, 0);
        g.drawString("BOOST", 60, 155);
    }

    // Bottom buttons hint
    g.setColor(0.5, 0.5, 0.5);
    g.setFont("6x8", 1);
    g.drawString("TAP: lights  SHAKE: honk", 20, 165);

    g.flip();
}

/**
 * Cleanup
 */
function cleanup() {
    Bangle.setHRMPower(0, "banglerc");
    if (gatt) gatt.disconnect();
}

E.on('kill', cleanup);

// Start
init();
