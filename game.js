const canvas = document.getElementById("canvas");
const canvasContext = canvas.getContext("2d");
const pacmanFrames = document.getElementById("animations");
const ghostFrames = document.getElementById("ghosts");

if (!canvas || !canvasContext) {
  console.error("Canvas or canvas context not found");
  alert("Error: Could not initialize game canvas");
}

let audioContext;
let initAudio = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
};

let playSound = (type) => {
  if (!audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  if (type === "eat") {
    oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(450, audioContext.currentTime + 0.05);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  } else if (type === "power") {
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.3);
    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.4);
  } else if (type === "eatGhost") {
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.15);
  } else if (type === "death") {
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.5);
    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  }
};

let createRect = (x, y, width, height, color) => {
  canvasContext.fillStyle = color;
  canvasContext.fillRect(x, y, width, height);
};
let drawCircle = (x, y, radius, color) => {
  canvasContext.fillStyle = color;
  canvasContext.beginPath();
  canvasContext.arc(x, y, radius, 0, Math.PI * 2);
  canvasContext.fill();
};
let drawText = (text, x, y, color, size) => {
  canvasContext.fillStyle = color;
  canvasContext.font = `${size}px Arial`;
  canvasContext.fillText(text, x, y);
};

let fps = 60;
let oneBlockSize = 20;
let wallColor = "#342DCA";
let wallSpaceWidth = oneBlockSize / 1.5;
let wallOffset = (oneBlockSize - wallSpaceWidth) / 2;
let wallInnerColor = "black";
let foodColor = "#FFB8AE";
let powerFoodColor = "#FFD700";

const DIRECTION_RIGHT = 4;
const DIRECTION_UP = 3;
const DIRECTION_LEFT = 2;
const DIRECTION_BOTTOM = 1;

let score = 0;
let lives = 3;
let gameState = "start";
let pacman;
let powerMode = false;
let powerModeTimer = 0;
let ghostPoints = [200, 400, 800, 1600];
let ghostsEaten = 0;
let particles = [];
let level = 1;
let baseGhostSpeed = 4;
let highScore = localStorage.getItem("pacmanHighScore") || 0;
let winTimer = 0;

let map = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1],
  [2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2],
  [1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 2, 1],
  [1, 2, 2, 2, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1],
  [1, 1, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 1, 1],
  [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

let originalMap = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1],
  [2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2],
  [1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 2, 1],
  [1, 2, 2, 2, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1],
  [1, 1, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 1, 1],
  [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

let gameLoop = () => {
  try {
    update();
    draw();
  } catch (error) {
    console.error("Error in game loop:", error);
  }
};

let update = () => {
  if (gameState === "playing") {
    pacman.moveProcess();
    pacman.eat();
    
    if (powerMode) {
      powerModeTimer--;
      if (powerModeTimer <= 0) {
        powerMode = false;
        ghostsEaten = 0;
        ghosts.forEach(ghost => ghost.setFrightened(false));
      }
    }
    
    ghosts.forEach(ghost => {
      ghost.moveProcess();
      if (ghost.checkGhostCollision()) {
        if (powerMode && ghost.frightened) {
          score += ghostPoints[ghostsEaten];
          ghostsEaten = Math.min(ghostsEaten + 1, 3);
          createParticles(ghost.x + oneBlockSize / 2, ghost.y + oneBlockSize / 2, "#0000FF");
          ghost.resetPosition();
          playSound("eatGhost");
        } else if (!powerMode || !ghost.frightened) {
          lives--;
          createParticles(pacman.x + oneBlockSize / 2, pacman.y + oneBlockSize / 2, "#FFD700");
          playSound("death");
          if (lives <= 0) {
            gameState = "gameover";
          } else {
            createNewPacman();
            powerMode = false;
            ghostsEaten = 0;
            ghosts.forEach(g => g.setFrightened(false));
          }
        }
      }
    });
    
    updateParticles();
    
    if (checkWin()) {
      gameState = "win";
      winTimer = 180;
    }
  } else if (gameState === "win") {
    winTimer--;
    if (winTimer <= 0) {
      nextLevel();
      gameState = "playing";
    }
  }
};

let draw = () => {
  createRect(0, 0, canvas.width, canvas.height, "black");
  drawWalls();
  drawFoods();
  pacman.draw();
  ghosts.forEach(ghost => ghost.draw());
  drawParticles();
  drawScore();
  drawLives();
  drawBorder();
  
  if (gameState === "start") {
    drawStartScreen();
  } else if (gameState === "gameover") {
    drawGameOverScreen();
  } else if (gameState === "win") {
    drawWinScreen();
  }
};

let gameInterval = setInterval(gameLoop, 1000 / fps);

let drawWalls = () => {
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map[0].length; j++) {
      if (map[i][j] == 1) {
        createRect(
          j * oneBlockSize,
          i * oneBlockSize,
          oneBlockSize,
          oneBlockSize,
          wallColor
        );
        
        if (j > 0 && map[i][j - 1] == 1) {
          createRect(
            j * oneBlockSize,
            i * oneBlockSize + wallOffset,
            wallSpaceWidth + wallOffset,
            wallSpaceWidth,
            wallInnerColor
          );
        }
        if (j < map[0].length - 1 && map[i][j + 1] == 1) {
          createRect(
            j * oneBlockSize + wallOffset,
            i * oneBlockSize + wallOffset,
            wallSpaceWidth + wallOffset,
            wallSpaceWidth,
            wallInnerColor
          );
        }
        if (i > 0 && map[i - 1][j] == 1) {
          createRect(
            j * oneBlockSize + wallOffset,
            i * oneBlockSize,
            wallSpaceWidth,
            wallSpaceWidth + wallOffset,
            wallInnerColor
          );
        }
        if (i < map.length - 1 && map[i + 1][j] == 1) {
          createRect(
            j * oneBlockSize + wallOffset,
            i * oneBlockSize + wallOffset,
            wallSpaceWidth,
            wallSpaceWidth + wallOffset,
            wallInnerColor
          );
        }
        
        canvasContext.strokeStyle = "#5555FF";
        canvasContext.lineWidth = 1;
        canvasContext.strokeRect(
          j * oneBlockSize,
          i * oneBlockSize,
          oneBlockSize,
          oneBlockSize
        );
      }
    }
  }
};

let drawFoods = () => {
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map[0].length; j++) {
      if (map[i][j] == 2) {
        drawCircle(
          j * oneBlockSize + oneBlockSize / 2,
          i * oneBlockSize + oneBlockSize / 2,
          3,
          foodColor
        );
      } else if (map[i][j] == 3) {
        drawCircle(
          j * oneBlockSize + oneBlockSize / 2,
          i * oneBlockSize + oneBlockSize / 2,
          7,
          powerFoodColor
        );
      }
    }
  }
};

let drawScore = () => {
  drawText("SCORE: " + score, oneBlockSize, oneBlockSize * 1.5, "#FFD700", 18);
  drawText("LEVEL: " + level, oneBlockSize * 10, oneBlockSize * 1.5, "#FFD700", 18);
  drawText("HIGH: " + highScore, oneBlockSize * 16, oneBlockSize * 1.5, "#FFD700", 18);
};

let drawLives = () => {
  drawText("LIVES: " + lives, oneBlockSize, oneBlockSize * 21.5, "#FFD700", 18);
};

let drawStartScreen = () => {
  canvasContext.fillStyle = "rgba(0, 0, 0, 0.8)";
  canvasContext.fillRect(0, 0, canvas.width, canvas.height);
  drawText("PACMAN", canvas.width / 2 - 55, canvas.height / 2 - 40, "#FFD700", 36);
  drawText("PRESS SPACE TO START", canvas.width / 2 - 110, canvas.height / 2 + 10, "#FFD700", 18);
  drawText("USE ARROW KEYS OR WASD TO MOVE", canvas.width / 2 - 150, canvas.height / 2 + 40, "white", 14);
};

let drawGameOverScreen = () => {
  canvasContext.fillStyle = "rgba(0, 0, 0, 0.8)";
  canvasContext.fillRect(0, 0, canvas.width, canvas.height);
  drawText("GAME OVER", canvas.width / 2 - 70, canvas.height / 2 - 30, "#FF0000", 32);
  drawText("FINAL SCORE: " + score, canvas.width / 2 - 70, canvas.height / 2 + 10, "#FFD700", 20);
  drawText("HIGH SCORE: " + highScore, canvas.width / 2 - 70, canvas.height / 2 + 40, "#FFD700", 20);
  
  if (score >= highScore && score > 0) {
    drawText("NEW HIGH SCORE!", canvas.width / 2 - 100, canvas.height / 2 + 70, "#00FF00", 16);
  }
  
  drawText("PRESS SPACE TO RESTART", canvas.width / 2 - 110, canvas.height / 2 + 100, "white", 16);
};

let drawWinScreen = () => {
  canvasContext.fillStyle = "rgba(0, 0, 0, 0.8)";
  canvasContext.fillRect(0, 0, canvas.width, canvas.height);
  drawText("LEVEL COMPLETE!", canvas.width / 2 - 100, canvas.height / 2 - 10, "#00FF00", 32);
  drawText("SCORE: " + score, canvas.width / 2 - 60, canvas.height / 2 + 30, "#FFD700", 20);
  drawText("GETTING READY FOR LEVEL " + (level + 1), canvas.width / 2 - 140, canvas.height / 2 + 60, "white", 16);
};

let checkWin = () => {
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map[0].length; j++) {
      if (map[i][j] == 2 || map[i][j] == 3) {
        return false;
      }
    }
  }
  return true;
};

let createParticles = (x, y, color) => {
  for (let i = 0; i < 10; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      life: 30,
      color: color
    });
  }
};

let updateParticles = () => {
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.95;
    p.vy *= 0.95;
    p.life--;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
};

let drawParticles = () => {
  particles.forEach(p => {
    canvasContext.globalAlpha = p.life / 30;
    canvasContext.fillStyle = p.color;
    canvasContext.beginPath();
    canvasContext.arc(p.x, p.y, 3, 0, Math.PI * 2);
    canvasContext.fill();
  });
  canvasContext.globalAlpha = 1;
};

let drawBorder = () => {
  let mazeWidth = map[0].length * oneBlockSize;
  let mazeHeight = map.length * oneBlockSize;
  
  canvasContext.fillStyle = "#342DCA";
  
  let borderWidth = oneBlockSize / 2;
  
  canvasContext.fillRect(-borderWidth, -borderWidth, mazeWidth + borderWidth * 2, borderWidth);
  canvasContext.fillRect(-borderWidth, -borderWidth, borderWidth, mazeHeight + borderWidth * 2);
  canvasContext.fillRect(mazeWidth, -borderWidth, borderWidth, mazeHeight + borderWidth * 2);
  canvasContext.fillRect(-borderWidth, mazeHeight, mazeWidth + borderWidth * 2, borderWidth);
  
  canvasContext.strokeStyle = "#342DCA";
  canvasContext.lineWidth = 3;
  canvasContext.strokeRect(-borderWidth - 2, -borderWidth - 2, mazeWidth + borderWidth * 2 + 4, mazeHeight + borderWidth * 2 + 4);
};

let createNewPacman = () => {
  try {
    pacman = new Pacman(
      oneBlockSize,
      oneBlockSize,
      oneBlockSize,
      oneBlockSize,
      oneBlockSize / 5
    );
    console.log("Pacman created successfully");
  } catch (error) {
    console.error("Error creating pacman:", error);
  }
};

let ghosts = [];

let createGhosts = () => {
  try {
    let speedMultiplier = 1 + (level - 1) * 0.1;
    let ghostSpeed = baseGhostSpeed * speedMultiplier;
    
    ghosts = [
      new Ghost(9 * oneBlockSize, 9 * oneBlockSize, oneBlockSize, oneBlockSize, ghostSpeed, 2 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7, "red"),
      new Ghost(10 * oneBlockSize, 9 * oneBlockSize, oneBlockSize, oneBlockSize, ghostSpeed, 0 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7, "pink"),
      new Ghost(11 * oneBlockSize, 9 * oneBlockSize, oneBlockSize, oneBlockSize, ghostSpeed, 1 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7, "cyan"),
      new Ghost(10 * oneBlockSize, 10 * oneBlockSize, oneBlockSize, oneBlockSize, ghostSpeed, 3 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7, "orange")
    ];
    console.log("Ghosts created successfully");
  } catch (error) {
    console.error("Error creating ghosts:", error);
    ghosts = [];
  }
};

let resetGame = () => {
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("pacmanHighScore", highScore);
  }
  score = 0;
  lives = 3;
  level = 1;
  powerMode = false;
  powerModeTimer = 0;
  ghostsEaten = 0;
  map = originalMap.map(row => [...row]);
  map[1][1] = 3;
  map[1][19] = 3;
  map[21][1] = 3;
  map[21][19] = 3;
  createNewPacman();
  createGhosts();
};

let nextLevel = () => {
  level++;
  powerMode = false;
  powerModeTimer = 0;
  ghostsEaten = 0;
  map = originalMap.map(row => [...row]);
  map[1][1] = 3;
  map[1][19] = 3;
  map[21][1] = 3;
  map[21][19] = 3;
  createNewPacman();
  createGhosts();
};

let initializeGame = () => {
  try {
    console.log("Initializing game...");
    console.log("Canvas:", canvas);
    console.log("Pacman frames:", pacmanFrames);
    console.log("Ghost frames:", ghostFrames);
    
    map[1][1] = 3;
    map[1][19] = 3;
    map[21][1] = 3;
    map[21][19] = 3;
    
    createNewPacman();
    createGhosts();
    gameLoop();
    console.log("Game initialized successfully");
  } catch (error) {
    console.error("Error initializing game:", error);
    alert("Failed to initialize game: " + error.message);
  }
};

window.onload = initializeGame;

window.addEventListener("keydown", (event) => {
    console.log("Key pressed:", event.keyCode, "Game state:", gameState);
    
    initAudio();
    let k = event.keyCode;

    if (k == 32) {
        if (gameState === "start" || gameState === "gameover" || gameState === "win") {
            console.log("Starting game...");
            resetGame();
            gameState = "playing";
            console.log("Game started, new state:", gameState);
        }
    }

    if (gameState === "playing") {
        if (k == 37 || k == 65) {
            pacman.nextDirection = DIRECTION_LEFT;
        } else if (k == 38 || k == 87) {
            pacman.nextDirection = DIRECTION_UP;
        } else if (k == 39 || k == 68) {
            pacman.nextDirection = DIRECTION_RIGHT;
        } else if (k == 40 || k == 83) {
            pacman.nextDirection = DIRECTION_BOTTOM;
        }
    }
})

canvas.addEventListener("click", () => {
    if (gameState === "start" || gameState === "gameover") {
        resetGame();
        gameState = "playing";
    }
})

let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    initAudio();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: false });

canvas.addEventListener("touchend", (e) => {
    e.preventDefault();
    let touchEndX = e.changedTouches[0].clientX;
    let touchEndY = e.changedTouches[0].clientY;
    
    let diffX = touchEndX - touchStartX;
    let diffY = touchEndY - touchStartY;
    
    if (Math.abs(diffX) < 10 && Math.abs(diffY) < 10) {
        if (gameState === "start" || gameState === "gameover") {
            resetGame();
            gameState = "playing";
        }
        return;
    }
    
    if (gameState === "playing") {
        if (Math.abs(diffX) > Math.abs(diffY)) {
            if (diffX > 0) {
                pacman.nextDirection = DIRECTION_RIGHT;
            } else {
                pacman.nextDirection = DIRECTION_LEFT;
            }
        } else {
            if (diffY > 0) {
                pacman.nextDirection = DIRECTION_BOTTOM;
            } else {
                pacman.nextDirection = DIRECTION_UP;
            }
        }
    }
}, { passive: false });
