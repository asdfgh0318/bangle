/**
 * Focus Flow - Pomodoro Timer with HR Gamification
 *
 * 25min focus / 5min break cycles
 * HR stability = Focus score = Points
 */

// Timer settings
var FOCUS_TIME = 25 * 60; // 25 minutes in seconds
var BREAK_TIME = 5 * 60;  // 5 minutes in seconds

// State
var state = "idle"; // idle, focus, break, paused
var timeLeft = FOCUS_TIME;
var sessionCount = 0;
var dailyPoints = 0;
var streak = 0;

// HR tracking
var bpm = 0;
var bpmReadings = [];
var focusScore = 0;
var sessionAvgHR = 0;
var sessionHRStability = 0;

// Timer
var timerInterval = null;
var lastTick = 0;

// Storage key
var STORAGE_KEY = "focusflow.json";

/**
 * Initialize app
 */
function init() {
  // Load saved data
  loadData();

  // Enable HRM
  Bangle.setHRMPower(1, "focusflow");
  Bangle.on('HRM', onHRM);

  // Touch handling
  Bangle.on('touch', onTouch);

  // Button for pause/resume
  setWatch(onButton, BTN, { repeat: true, edge: "rising" });

  // Draw loop
  setInterval(draw, 100);

  // Initial draw
  draw();
}

/**
 * Load saved data
 */
function loadData() {
  try {
    var data = require("Storage").readJSON(STORAGE_KEY, true);
    if (data) {
      dailyPoints = data.dailyPoints || 0;
      streak = data.streak || 0;
      sessionCount = data.sessionCount || 0;

      // Check if it's a new day
      var today = new Date().toDateString();
      if (data.lastDate !== today) {
        // New day - check streak
        var yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (data.lastDate === yesterday.toDateString() && data.dailyPoints > 0) {
          streak++;
        } else if (data.lastDate !== today) {
          streak = 0;
        }
        dailyPoints = 0;
        sessionCount = 0;
      }
    }
  } catch (e) {
    // First run
  }
}

/**
 * Save data
 */
function saveData() {
  var data = {
    dailyPoints: dailyPoints,
    streak: streak,
    sessionCount: sessionCount,
    lastDate: new Date().toDateString()
  };
  require("Storage").writeJSON(STORAGE_KEY, data);
}

/**
 * HRM callback
 */
function onHRM(data) {
  if (data.confidence > 50) {
    bpm = data.bpm;

    // Track during focus sessions
    if (state === "focus") {
      bpmReadings.push(bpm);

      // Calculate running stability
      if (bpmReadings.length >= 3) {
        var avg = bpmReadings.reduce((a, b) => a + b) / bpmReadings.length;
        var variance = bpmReadings.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / bpmReadings.length;
        sessionHRStability = Math.max(0, 100 - variance);
        sessionAvgHR = Math.round(avg);

        // Focus score updates live
        focusScore = Math.round(sessionHRStability);
      }
    }
  }
}

/**
 * Touch handler
 */
function onTouch(btn, xy) {
  if (!xy) return;

  var y = xy.y;

  if (state === "idle") {
    // Tap anywhere to start
    startFocus();
  } else if (y > 140) {
    // Bottom area - skip/stop
    if (state === "focus" || state === "break") {
      stopSession();
    }
  }
}

/**
 * Button handler - pause/resume
 */
function onButton() {
  if (state === "focus") {
    pauseSession();
  } else if (state === "paused") {
    resumeSession();
  } else if (state === "idle") {
    startFocus();
  } else if (state === "break") {
    // Skip break, start new focus
    startFocus();
  }
}

/**
 * Start focus session
 */
function startFocus() {
  state = "focus";
  timeLeft = FOCUS_TIME;
  bpmReadings = [];
  focusScore = 0;
  sessionHRStability = 0;

  Bangle.buzz(100);
  startTimer();
}

/**
 * Start break
 */
function startBreak() {
  // Calculate points from focus session
  var points = calculatePoints();
  dailyPoints += points;
  sessionCount++;
  saveData();

  state = "break";
  timeLeft = BREAK_TIME;

  // Happy buzz pattern
  Bangle.buzz(100);
  setTimeout(() => Bangle.buzz(100), 200);
  setTimeout(() => Bangle.buzz(100), 400);

  startTimer();
}

/**
 * Calculate points from session
 */
function calculatePoints() {
  // Base points for completing session
  var base = 100;

  // Bonus for HR stability (up to 50 extra points)
  var stabilityBonus = Math.round(sessionHRStability * 0.5);

  // Streak bonus
  var streakBonus = Math.min(streak * 5, 50);

  return base + stabilityBonus + streakBonus;
}

/**
 * Pause session
 */
function pauseSession() {
  state = "paused";
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  Bangle.buzz(50);
}

/**
 * Resume session
 */
function resumeSession() {
  state = "focus";
  startTimer();
  Bangle.buzz(50);
}

/**
 * Stop session
 */
function stopSession() {
  state = "idle";
  timeLeft = FOCUS_TIME;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  Bangle.buzz(30);
}

/**
 * Start timer interval
 */
function startTimer() {
  if (timerInterval) clearInterval(timerInterval);

  lastTick = Date.now();
  timerInterval = setInterval(function() {
    var now = Date.now();
    var elapsed = Math.floor((now - lastTick) / 1000);

    if (elapsed >= 1) {
      timeLeft -= elapsed;
      lastTick = now;

      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;

        if (state === "focus") {
          startBreak();
        } else if (state === "break") {
          // Break done, ready for next focus
          state = "idle";
          timeLeft = FOCUS_TIME;
          Bangle.buzz(200);
        }
      }
    }
  }, 250);
}

/**
 * Format time as MM:SS
 */
function formatTime(seconds) {
  var m = Math.floor(seconds / 60);
  var s = seconds % 60;
  return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}

/**
 * Draw UI
 */
function draw() {
  g.clear();

  // Background
  if (state === "focus") {
    g.setColor(0.1, 0.1, 0.2); // Dark blue
  } else if (state === "break") {
    g.setColor(0.1, 0.2, 0.1); // Dark green
  } else if (state === "paused") {
    g.setColor(0.2, 0.15, 0.1); // Dark orange
  } else {
    g.setColor(0, 0, 0);
  }
  g.fillRect(0, 0, 176, 176);

  // Title bar
  g.setColor(0.3, 0.3, 0.3);
  g.fillRect(0, 0, 176, 24);

  // State indicator
  g.setColor(1, 1, 1);
  g.setFont("6x8", 1);
  var stateText = state.toUpperCase();
  if (state === "idle") stateText = "READY";
  g.drawString(stateText, 70, 8);

  // HR indicator
  if (bpm > 0) {
    g.setColor(1, 0.3, 0.3);
    g.drawString(bpm + " BPM", 5, 8);
  }

  // Session count
  g.setColor(0.6, 0.6, 0.6);
  g.drawString("#" + sessionCount, 150, 8);

  // Main content
  if (state === "idle") {
    drawIdleScreen();
  } else {
    drawTimerScreen();
  }

  // Bottom bar
  drawBottomBar();

  g.flip();
}

/**
 * Draw idle/ready screen
 */
function drawIdleScreen() {
  // Big play icon
  g.setColor(0.4, 0.8, 0.4);
  g.fillCircle(88, 75, 30);
  g.setColor(0, 0, 0);
  // Triangle play button
  g.fillPoly([78, 60, 78, 90, 105, 75]);

  // Instructions
  g.setColor(0.7, 0.7, 0.7);
  g.setFont("6x8", 1);
  g.drawString("TAP TO START", 52, 115);

  // Stats
  g.setColor(1, 0.8, 0.2);
  g.drawString("TODAY: " + dailyPoints + " pts", 50, 130);

  if (streak > 0) {
    g.setColor(1, 0.5, 0.2);
    g.drawString("STREAK: " + streak + " days", 48, 142);
  }
}

/**
 * Draw timer screen
 */
function drawTimerScreen() {
  // Big timer
  g.setColor(1, 1, 1);
  g.setFont("6x8", 4);
  var timeStr = formatTime(timeLeft);
  var tw = g.stringWidth(timeStr);
  g.drawString(timeStr, (176 - tw) / 2, 40);

  // Progress bar
  var progress;
  if (state === "focus" || state === "paused") {
    progress = 1 - (timeLeft / FOCUS_TIME);
  } else {
    progress = 1 - (timeLeft / BREAK_TIME);
  }

  g.setColor(0.2, 0.2, 0.2);
  g.fillRect(20, 85, 156, 95);

  if (state === "focus" || state === "paused") {
    g.setColor(0.3, 0.6, 1);
  } else {
    g.setColor(0.3, 0.8, 0.4);
  }
  g.fillRect(20, 85, 20 + progress * 136, 95);

  // Focus score (during focus)
  if ((state === "focus" || state === "paused") && focusScore > 0) {
    g.setColor(0.5, 0.5, 0.5);
    g.setFont("6x8", 1);
    g.drawString("FOCUS SCORE", 55, 105);

    // Score bar
    g.setColor(0.2, 0.2, 0.2);
    g.fillRect(30, 117, 146, 127);

    // Color based on score
    if (focusScore > 70) {
      g.setColor(0.3, 0.9, 0.4);
    } else if (focusScore > 40) {
      g.setColor(0.9, 0.7, 0.2);
    } else {
      g.setColor(0.8, 0.3, 0.3);
    }
    var scoreW = (focusScore / 100) * 116;
    g.fillRect(30, 117, 30 + scoreW, 127);

    g.setColor(1, 1, 1);
    g.drawString(focusScore + "%", 80, 118);
  }

  // Break message
  if (state === "break") {
    g.setColor(0.5, 1, 0.5);
    g.setFont("6x8", 2);
    g.drawString("BREAK TIME!", 30, 110);

    g.setColor(0.7, 0.7, 0.7);
    g.setFont("6x8", 1);
    g.drawString("Earned: +" + calculatePoints() + " pts", 45, 135);
  }

  // Paused indicator
  if (state === "paused") {
    g.setColor(1, 0.7, 0.2);
    g.setFont("6x8", 2);
    g.drawString("PAUSED", 50, 135);
  }
}

/**
 * Draw bottom control bar
 */
function drawBottomBar() {
  g.setColor(0.15, 0.15, 0.15);
  g.fillRect(0, 154, 176, 176);

  g.setColor(0.6, 0.6, 0.6);
  g.setFont("6x8", 1);

  if (state === "idle") {
    g.drawString("BTN: START", 55, 162);
  } else if (state === "focus") {
    g.drawString("BTN: PAUSE  TAP: STOP", 20, 162);
  } else if (state === "paused") {
    g.drawString("BTN: RESUME  TAP: STOP", 15, 162);
  } else if (state === "break") {
    g.drawString("BTN: SKIP BREAK", 40, 162);
  }
}

/**
 * Cleanup
 */
E.on('kill', function() {
  Bangle.setHRMPower(0, "focusflow");
  if (timerInterval) clearInterval(timerInterval);
  saveData();
});

// Start
init();
