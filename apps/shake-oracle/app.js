/**
 * Shake Oracle - Decision Maker with HR Confidence
 *
 * Shake the watch to get answers!
 * Confidence % based on how calm you are.
 */

// 8-Ball answers
var ANSWERS = [
  // Positive
  "YES", "ABSOLUTELY", "FOR SURE", "WITHOUT DOUBT",
  "DEFINITELY", "YES!", "COUNT ON IT", "MOST LIKELY",
  // Neutral
  "MAYBE", "ASK AGAIN", "UNCLEAR", "POSSIBLY",
  "THINK HARDER", "WHO KNOWS", "PERHAPS",
  // Negative
  "NO", "NOPE", "UNLIKELY", "DOUBTFUL",
  "NO WAY", "FORGET IT", "NOT TODAY"
];

// State
var mode = 0; // 0=8ball, 1=dice, 2=yesno
var modes = ["8BALL", "DICE", "YES/NO"];
var result = null;
var confidence = 0;
var bpm = 75;
var bpmStability = 100; // How stable HR is (0-100)
var lastBpms = [];
var shaking = false;
var shakeStart = 0;
var animFrame = 0;

// Dice settings
var diceType = 6; // D6 default
var diceTypes = [4, 6, 8, 10, 12, 20, 100];
var diceIdx = 1;

/**
 * Initialize
 */
function init() {
  // Enable HRM
  Bangle.setHRMPower(1, "oracle");
  Bangle.on('HRM', onHRM);

  // Accelerometer for shake
  Bangle.on('accel', onAccel);

  // Touch for mode switch
  Bangle.on('touch', onTouch);

  // Button cycles dice type in dice mode
  setWatch(onButton, BTN, { repeat: true, edge: "rising" });

  // Draw loop
  setInterval(draw, 50);

  // Initial draw
  result = "SHAKE ME";
  draw();
}

/**
 * HRM callback - track stability
 */
function onHRM(data) {
  if (data.confidence > 50) {
    bpm = data.bpm;
    lastBpms.push(bpm);
    if (lastBpms.length > 10) lastBpms.shift();

    // Calculate stability (lower variance = more stable)
    if (lastBpms.length >= 3) {
      var avg = lastBpms.reduce((a,b) => a+b) / lastBpms.length;
      var variance = lastBpms.reduce((a,b) => a + Math.pow(b-avg, 2), 0) / lastBpms.length;
      bpmStability = Math.max(0, 100 - variance * 2);
    }
  }
}

/**
 * Accelerometer - detect shakes
 */
function onAccel(data) {
  var mag = Math.sqrt(data.x*data.x + data.y*data.y + data.z*data.z);

  if (mag > 1.8 && !shaking) {
    // Shake started
    shaking = true;
    shakeStart = Date.now();
    result = null;
    animFrame = 0;
    Bangle.buzz(30);
  }

  if (shaking && mag < 1.3) {
    // Shake ended
    var shakeDuration = Date.now() - shakeStart;
    if (shakeDuration > 200) {
      generateResult();
    }
    shaking = false;
  }
}

/**
 * Generate result based on mode
 */
function generateResult() {
  // Calculate confidence from HR stability
  confidence = Math.round(bpmStability * 0.8 + Math.random() * 20);
  confidence = Math.min(99, Math.max(10, confidence));

  // Low confidence = uncertain answers more likely
  var uncertain = confidence < 50;

  switch (mode) {
    case 0: // 8-Ball
      if (uncertain && Math.random() < 0.4) {
        // Pick neutral answer
        result = ANSWERS[8 + Math.floor(Math.random() * 7)];
      } else {
        result = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];
      }
      break;

    case 1: // Dice
      result = "" + (Math.floor(Math.random() * diceType) + 1);
      break;

    case 2: // Yes/No
      if (uncertain && Math.random() < 0.3) {
        result = "MAYBE";
      } else {
        result = Math.random() < 0.5 ? "YES" : "NO";
      }
      break;
  }

  // Haptic feedback
  Bangle.buzz(100);
  setTimeout(() => Bangle.buzz(50), 150);
}

/**
 * Touch - switch modes
 */
function onTouch(btn, xy) {
  if (!xy) return;

  // Bottom third = mode switch
  if (xy.y > 130) {
    mode = (mode + 1) % 3;
    result = "SHAKE ME";
    Bangle.buzz(30);
  }
}

/**
 * Button - cycle dice type
 */
function onButton() {
  if (mode === 1) {
    diceIdx = (diceIdx + 1) % diceTypes.length;
    diceType = diceTypes[diceIdx];
    result = "D" + diceType;
    Bangle.buzz(30);
  } else {
    // In other modes, button also switches mode
    mode = (mode + 1) % 3;
    result = "SHAKE ME";
    Bangle.buzz(30);
  }
}

/**
 * Draw UI
 */
function draw() {
  g.clear();

  // Background
  g.setColor(0, 0, 0);
  g.fillRect(0, 0, 176, 176);

  // Title bar
  g.setColor(0.3, 0.3, 0.3);
  g.fillRect(0, 0, 176, 24);
  g.setColor(1, 1, 1);
  g.setFont("6x8", 1);
  g.drawString(modes[mode], 70, 8);

  // Dice type indicator
  if (mode === 1) {
    g.setColor(0.6, 0.6, 0.6);
    g.drawString("D" + diceType, 140, 8);
  }

  // HR indicator
  g.setColor(1, 0.3, 0.3);
  g.drawString(bpm + " BPM", 5, 8);

  // Main result area
  if (shaking) {
    // Shaking animation
    animFrame++;
    g.setColor(0.5, 0.5, 0.5);
    g.setFont("6x8", 2);
    var dots = ".".repeat((animFrame % 4));
    g.drawString("THINKING" + dots, 30, 75);

    // Swirling effect
    g.setColor(0.3, 0.3, 0.5);
    for (var i = 0; i < 5; i++) {
      var angle = (animFrame * 0.1) + (i * Math.PI * 2 / 5);
      var x = 88 + Math.cos(angle) * 30;
      var y = 88 + Math.sin(angle) * 30;
      g.fillCircle(x, y, 5);
    }
  } else if (result) {
    // Result display
    drawResult();
  }

  // Confidence bar (only show after result)
  if (result && !shaking && result !== "SHAKE ME") {
    drawConfidence();
  }

  // Bottom mode switcher
  g.setColor(0.2, 0.2, 0.2);
  g.fillRect(0, 150, 176, 176);
  g.setColor(0.7, 0.7, 0.7);
  g.setFont("6x8", 1);
  g.drawString("TAP TO SWITCH MODE", 30, 160);

  g.flip();
}

/**
 * Draw the result with styling
 */
function drawResult() {
  var text = result;

  // Color based on answer sentiment
  if (mode === 0) { // 8-Ball
    if (["YES", "ABSOLUTELY", "FOR SURE", "WITHOUT DOUBT", "DEFINITELY", "YES!", "COUNT ON IT", "MOST LIKELY"].includes(text)) {
      g.setColor(0.2, 1, 0.4); // Green
    } else if (["NO", "NOPE", "UNLIKELY", "DOUBTFUL", "NO WAY", "FORGET IT", "NOT TODAY"].includes(text)) {
      g.setColor(1, 0.3, 0.3); // Red
    } else {
      g.setColor(1, 0.8, 0.2); // Yellow for neutral
    }
  } else if (mode === 2) { // Yes/No
    if (text === "YES") g.setColor(0.2, 1, 0.4);
    else if (text === "NO") g.setColor(1, 0.3, 0.3);
    else g.setColor(1, 0.8, 0.2);
  } else {
    g.setColor(0.4, 0.8, 1); // Blue for dice
  }

  // Draw result box
  var boxY = 55;
  var boxH = 50;
  g.fillRect(20, boxY, 156, boxY + boxH);

  // Result text
  g.setColor(0, 0, 0);
  var fontSize = text.length > 8 ? 2 : 3;
  g.setFont("6x8", fontSize);
  var textW = g.stringWidth(text);
  g.drawString(text, (176 - textW) / 2, boxY + (boxH - fontSize * 8) / 2 + 2);
}

/**
 * Draw confidence meter
 */
function drawConfidence() {
  var y = 115;

  g.setColor(0.5, 0.5, 0.5);
  g.setFont("6x8", 1);
  g.drawString("CONFIDENCE", 55, y);

  // Bar background
  g.setColor(0.2, 0.2, 0.2);
  g.fillRect(30, y + 12, 146, y + 22);

  // Bar fill - color based on confidence
  if (confidence > 70) {
    g.setColor(0.2, 0.8, 0.4);
  } else if (confidence > 40) {
    g.setColor(0.9, 0.7, 0.2);
  } else {
    g.setColor(0.8, 0.3, 0.3);
  }
  var fillW = (confidence / 100) * 116;
  g.fillRect(30, y + 12, 30 + fillW, y + 22);

  // Percentage
  g.setColor(1, 1, 1);
  g.drawString(confidence + "%", 78, y + 13);
}

/**
 * Cleanup
 */
E.on('kill', function() {
  Bangle.setHRMPower(0, "oracle");
});

// Start
init();
