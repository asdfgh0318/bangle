/**
 * Zen Maze - Tilt Labyrinth with HR Calmness
 *
 * Tilt to roll ball through maze.
 * Lower HR = smoother control. Stay calm to win!
 */

// Level definitions (11x11 grid)
// 0=path, 1=wall, 2=star, 3=start, 4=goal
var LEVELS = [
  // Level 1 - Simple intro
  [
    [1,1,1,1,1,1,1,1,1,1,1],
    [1,3,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,1,0,1],
    [1,0,1,0,1,2,1,0,1,0,1],
    [1,0,0,0,1,0,1,0,0,0,1],
    [1,1,1,0,1,0,1,0,1,1,1],
    [1,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,2,0,0,0,4,1],
    [1,1,1,1,1,1,1,1,1,1,1]
  ],
  // Level 2 - Spiral
  [
    [1,1,1,1,1,1,1,1,1,1,1],
    [1,3,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,2,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,2,0,0,0,0,4,1],
    [1,1,1,1,1,1,1,1,1,1,1]
  ],
  // Level 3 - Zigzag
  [
    [1,1,1,1,1,1,1,1,1,1,1],
    [1,3,0,0,1,0,0,0,1,0,1],
    [1,1,1,0,1,0,1,0,1,0,1],
    [1,0,0,0,1,0,1,0,1,0,1],
    [1,0,1,1,1,0,1,0,1,0,1],
    [1,0,0,0,0,0,1,2,1,0,1],
    [1,0,1,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,1,0,1],
    [1,1,1,1,1,1,1,0,1,0,1],
    [1,2,0,0,0,0,0,0,0,4,1],
    [1,1,1,1,1,1,1,1,1,1,1]
  ],
  // Level 4 - Chamber maze
  [
    [1,1,1,1,1,1,1,1,1,1,1],
    [1,3,0,0,0,1,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,0,1],
    [1,0,1,2,0,0,0,0,1,0,1],
    [1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,2,1,0,1],
    [1,0,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,4,1],
    [1,1,1,1,1,1,1,1,1,1,1]
  ],
  // Level 5 - Challenge
  [
    [1,1,1,1,1,1,1,1,1,1,1],
    [1,3,0,1,0,0,0,1,0,2,1],
    [1,0,0,1,0,1,0,1,0,1,1],
    [1,1,0,1,0,1,0,0,0,0,1],
    [1,0,0,0,0,1,1,1,1,0,1],
    [1,0,1,1,0,0,0,0,1,0,1],
    [1,0,1,0,0,1,1,0,1,0,1],
    [1,0,1,0,1,1,2,0,0,0,1],
    [1,0,0,0,0,0,0,1,1,0,1],
    [1,1,1,1,1,1,0,0,0,4,1],
    [1,1,1,1,1,1,1,1,1,1,1]
  ]
];

// Game constants
var CELL_SIZE = 14;
var MAZE_OFFSET_X = 11;
var MAZE_OFFSET_Y = 28;
var BALL_RADIUS = 5;

// Game state
var level = 0;
var ballX = 0;
var ballY = 0;
var ballVX = 0;
var ballVY = 0;
var stars = 0;
var totalStars = 0;
var starsCollected = [];
var gameState = "menu"; // menu, playing, won, levelComplete

// HR state
var bpm = 70;
var bpmReadings = [];
var calmness = 100; // 0-100, higher = calmer
var avgBpm = 70;

// High scores
var STORAGE_KEY = "zenmaze.json";
var highScores = [];

/**
 * Initialize
 */
function init() {
  loadData();

  // HRM
  Bangle.setHRMPower(1, "zenmaze");
  Bangle.on('HRM', onHRM);

  // Accelerometer
  Bangle.on('accel', onAccel);

  // Touch
  Bangle.on('touch', onTouch);

  // Button
  setWatch(onButton, BTN, { repeat: true, edge: "rising" });

  // Game loop
  setInterval(update, 33); // ~30fps
  setInterval(draw, 50);

  draw();
}

/**
 * Load saved data
 */
function loadData() {
  try {
    var data = require("Storage").readJSON(STORAGE_KEY, true);
    if (data && data.highScores) {
      highScores = data.highScores;
    }
  } catch (e) {}
}

/**
 * Save data
 */
function saveData() {
  require("Storage").writeJSON(STORAGE_KEY, { highScores: highScores });
}

/**
 * HRM callback
 */
function onHRM(data) {
  if (data.confidence > 50) {
    bpm = data.bpm;
    bpmReadings.push(bpm);
    if (bpmReadings.length > 20) bpmReadings.shift();

    // Calculate average and calmness
    if (bpmReadings.length >= 3) {
      avgBpm = Math.round(bpmReadings.reduce((a, b) => a + b) / bpmReadings.length);

      // Calmness: lower BPM = calmer, also consider variance
      var variance = bpmReadings.reduce((a, b) => a + Math.pow(b - avgBpm, 2), 0) / bpmReadings.length;

      // Base calmness on BPM (60-100 range mapped to 100-0)
      var bpmCalm = Math.max(0, Math.min(100, (100 - avgBpm) * 2.5 + 100));

      // Stability bonus (low variance = bonus)
      var stabilityBonus = Math.max(0, 30 - variance);

      calmness = Math.min(100, Math.max(0, bpmCalm * 0.7 + stabilityBonus));
    }
  }
}

/**
 * Accelerometer - ball physics
 */
function onAccel(data) {
  if (gameState !== "playing") return;

  // Tilt affects velocity
  var tiltX = data.x * 2;
  var tiltY = data.y * 2;

  // Jitter based on calmness (low calmness = more jitter)
  var jitter = (100 - calmness) / 100;
  if (jitter > 0.1) {
    tiltX += (Math.random() - 0.5) * jitter * 0.8;
    tiltY += (Math.random() - 0.5) * jitter * 0.8;
  }

  // Apply acceleration
  ballVX += tiltX * 0.15;
  ballVY += tiltY * 0.15;

  // Friction (more friction when calm for better control)
  var friction = 0.85 + (calmness / 100) * 0.1;
  ballVX *= friction;
  ballVY *= friction;

  // Speed limit
  var maxSpeed = 2 + (calmness / 100);
  ballVX = Math.max(-maxSpeed, Math.min(maxSpeed, ballVX));
  ballVY = Math.max(-maxSpeed, Math.min(maxSpeed, ballVY));
}

/**
 * Game update loop
 */
function update() {
  if (gameState !== "playing") return;

  // Move ball
  var newX = ballX + ballVX;
  var newY = ballY + ballVY;

  // Collision detection
  var cellX = Math.floor(newX / CELL_SIZE);
  var cellY = Math.floor(newY / CELL_SIZE);

  var maze = LEVELS[level];

  // Check X movement
  var testCellX = Math.floor(newX / CELL_SIZE);
  if (testCellX >= 0 && testCellX < 11 && maze[cellY] && maze[cellY][testCellX] !== 1) {
    ballX = newX;
  } else {
    ballVX = -ballVX * 0.3; // Bounce
  }

  // Check Y movement
  var testCellY = Math.floor(newY / CELL_SIZE);
  if (testCellY >= 0 && testCellY < 11 && maze[testCellY] && maze[testCellY][cellX] !== 1) {
    ballY = newY;
  } else {
    ballVY = -ballVY * 0.3; // Bounce
  }

  // Current cell
  cellX = Math.floor(ballX / CELL_SIZE);
  cellY = Math.floor(ballY / CELL_SIZE);

  if (maze[cellY] && maze[cellY][cellX] !== undefined) {
    var cell = maze[cellY][cellX];

    // Star collection
    if (cell === 2) {
      var starKey = cellX + "," + cellY;
      if (starsCollected.indexOf(starKey) === -1) {
        starsCollected.push(starKey);
        stars++;
        Bangle.buzz(30);
      }
    }

    // Goal reached
    if (cell === 4) {
      levelComplete();
    }
  }
}

/**
 * Level complete
 */
function levelComplete() {
  gameState = "levelComplete";
  Bangle.buzz(100);
  setTimeout(() => Bangle.buzz(100), 150);
  setTimeout(() => Bangle.buzz(200), 300);

  // Calculate score
  var score = stars * 100 + Math.round(calmness) * 10;

  // Save high score
  if (!highScores[level] || score > highScores[level]) {
    highScores[level] = score;
    saveData();
  }
}

/**
 * Start level
 */
function startLevel(lvl) {
  level = lvl;
  var maze = LEVELS[level];

  // Find start position and count stars
  stars = 0;
  totalStars = 0;
  starsCollected = [];

  for (var y = 0; y < maze.length; y++) {
    for (var x = 0; x < maze[y].length; x++) {
      if (maze[y][x] === 3) {
        ballX = x * CELL_SIZE + CELL_SIZE / 2;
        ballY = y * CELL_SIZE + CELL_SIZE / 2;
      }
      if (maze[y][x] === 2) {
        totalStars++;
      }
    }
  }

  ballVX = 0;
  ballVY = 0;
  gameState = "playing";
  Bangle.buzz(50);
}

/**
 * Touch handler
 */
function onTouch() {
  if (gameState === "menu") {
    startLevel(0);
  } else if (gameState === "levelComplete") {
    if (level < LEVELS.length - 1) {
      startLevel(level + 1);
    } else {
      gameState = "won";
    }
  } else if (gameState === "won") {
    gameState = "menu";
  }
}

/**
 * Button handler
 */
function onButton() {
  if (gameState === "playing") {
    // Restart level
    startLevel(level);
  } else {
    onTouch();
  }
}

/**
 * Draw
 */
function draw() {
  g.clear();
  g.setColor(0, 0, 0);
  g.fillRect(0, 0, 176, 176);

  if (gameState === "menu") {
    drawMenu();
  } else if (gameState === "playing") {
    drawGame();
  } else if (gameState === "levelComplete") {
    drawLevelComplete();
  } else if (gameState === "won") {
    drawWon();
  }

  g.flip();
}

/**
 * Draw menu
 */
function drawMenu() {
  // Title
  g.setColor(0.4, 0.8, 0.6);
  g.setFont("6x8", 3);
  g.drawString("ZEN", 60, 30);
  g.drawString("MAZE", 50, 55);

  // Subtitle
  g.setColor(0.6, 0.6, 0.6);
  g.setFont("6x8", 1);
  g.drawString("Stay calm to control", 35, 90);

  // HR indicator
  if (bpm > 0) {
    g.setColor(1, 0.4, 0.4);
    g.drawString("HR: " + bpm + " BPM", 55, 110);
  }

  // Start prompt
  g.setColor(1, 1, 1);
  g.setFont("6x8", 2);
  g.drawString("TAP TO START", 20, 140);
}

/**
 * Draw game
 */
function drawGame() {
  var maze = LEVELS[level];

  // Draw maze
  for (var y = 0; y < maze.length; y++) {
    for (var x = 0; x < maze[y].length; x++) {
      var px = MAZE_OFFSET_X + x * CELL_SIZE;
      var py = MAZE_OFFSET_Y + y * CELL_SIZE;

      if (maze[y][x] === 1) {
        // Wall
        g.setColor(0.3, 0.3, 0.4);
        g.fillRect(px, py, px + CELL_SIZE - 1, py + CELL_SIZE - 1);
      } else if (maze[y][x] === 2) {
        // Star (if not collected)
        var starKey = x + "," + y;
        if (starsCollected.indexOf(starKey) === -1) {
          g.setColor(1, 0.9, 0.2);
          drawStar(px + CELL_SIZE / 2, py + CELL_SIZE / 2, 4);
        }
      } else if (maze[y][x] === 4) {
        // Goal
        g.setColor(0.2, 0.8, 0.4);
        g.fillCircle(px + CELL_SIZE / 2, py + CELL_SIZE / 2, 5);
      }
    }
  }

  // Draw ball
  var screenX = MAZE_OFFSET_X + ballX;
  var screenY = MAZE_OFFSET_Y + ballY;

  // Ball glow based on calmness
  if (calmness > 70) {
    g.setColor(0.2, 0.4, 0.6);
  } else if (calmness > 40) {
    g.setColor(0.4, 0.4, 0.2);
  } else {
    g.setColor(0.5, 0.2, 0.2);
  }
  g.fillCircle(screenX, screenY, BALL_RADIUS + 2);

  g.setColor(0.6, 0.8, 1);
  g.fillCircle(screenX, screenY, BALL_RADIUS);

  // HUD
  drawHUD();
}

/**
 * Draw star shape
 */
function drawStar(cx, cy, r) {
  var pts = [];
  for (var i = 0; i < 10; i++) {
    var angle = (i * Math.PI / 5) - Math.PI / 2;
    var rad = (i % 2 === 0) ? r : r * 0.5;
    pts.push(cx + Math.cos(angle) * rad);
    pts.push(cy + Math.sin(angle) * rad);
  }
  g.fillPoly(pts);
}

/**
 * Draw HUD
 */
function drawHUD() {
  // Top bar
  g.setColor(0.15, 0.15, 0.15);
  g.fillRect(0, 0, 176, 24);

  // Level
  g.setColor(1, 1, 1);
  g.setFont("6x8", 1);
  g.drawString("LVL " + (level + 1), 5, 8);

  // Stars
  g.setColor(1, 0.9, 0.2);
  g.drawString(stars + "/" + totalStars + " *", 60, 8);

  // Calmness indicator
  var calmColor;
  if (calmness > 70) {
    calmColor = [0.3, 0.9, 0.5];
  } else if (calmness > 40) {
    calmColor = [0.9, 0.8, 0.3];
  } else {
    calmColor = [0.9, 0.4, 0.3];
  }
  g.setColor(calmColor[0], calmColor[1], calmColor[2]);
  g.drawString("CALM:" + Math.round(calmness), 115, 8);
}

/**
 * Draw level complete screen
 */
function drawLevelComplete() {
  g.setColor(0.2, 0.5, 0.3);
  g.setFont("6x8", 2);
  g.drawString("LEVEL " + (level + 1), 45, 30);
  g.drawString("COMPLETE!", 35, 50);

  // Stats
  g.setColor(1, 0.9, 0.2);
  g.setFont("6x8", 1);
  g.drawString("Stars: " + stars + "/" + totalStars, 60, 80);

  g.setColor(0.5, 0.8, 1);
  g.drawString("Calmness: " + Math.round(calmness) + "%", 50, 95);

  // Score
  var score = stars * 100 + Math.round(calmness) * 10;
  g.setColor(1, 1, 1);
  g.setFont("6x8", 2);
  g.drawString("SCORE: " + score, 35, 115);

  // Next level prompt
  g.setColor(0.7, 0.7, 0.7);
  g.setFont("6x8", 1);
  if (level < LEVELS.length - 1) {
    g.drawString("TAP FOR NEXT LEVEL", 30, 150);
  } else {
    g.drawString("TAP TO CONTINUE", 40, 150);
  }
}

/**
 * Draw won screen
 */
function drawWon() {
  g.setColor(1, 0.8, 0.2);
  g.setFont("6x8", 3);
  g.drawString("YOU", 65, 30);
  g.drawString("WON!", 55, 60);

  // Total score
  var total = 0;
  for (var i = 0; i < highScores.length; i++) {
    total += highScores[i] || 0;
  }

  g.setColor(1, 1, 1);
  g.setFont("6x8", 2);
  g.drawString("TOTAL: " + total, 40, 100);

  g.setColor(0.6, 0.6, 0.6);
  g.setFont("6x8", 1);
  g.drawString("All 5 levels complete!", 30, 130);
  g.drawString("TAP FOR MENU", 50, 155);
}

/**
 * Cleanup
 */
E.on('kill', function() {
  Bangle.setHRMPower(0, "zenmaze");
  saveData();
});

// Start
init();
