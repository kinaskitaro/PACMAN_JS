const canvas = document.getElementById("canvas");
const canvasContext = canvas.getContext("2d");
const pacmanFrames = document.getElementById("animations");
const ghostFrames = document.getElementById("ghosts");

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

let map = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
  [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1],
  [2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2],
  [1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 0, 0, 0, 0],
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
  update();
  draw();
};

let update = () => {
  if (gameState === "playing") {
    pacman.moveProcess();
    pacman.eat();
    
    ghosts.forEach(ghost => {
      ghost.moveProcess();
      if (ghost.checkGhostCollision()) {
        lives--;
        if (lives <= 0) {
          gameState = "gameover";
        } else {
          createNewPacman();
        }
      }
    });
  }
};

let draw = () => {
  createRect(0, 0, canvas.width, canvas.height, "black");
  drawWalls();
  drawFoods();
  pacman.draw();
  ghosts.forEach(ghost => ghost.draw());
  drawScore();
  drawLives();
  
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
      }
    }
  }
};

let drawScore = () => {
  drawText("SCORE: " + score, oneBlockSize, oneBlockSize * 1.5, "#FFD700", 18);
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
  drawText("GAME OVER", canvas.width / 2 - 70, canvas.height / 2 - 10, "#FF0000", 32);
  drawText("FINAL SCORE: " + score, canvas.width / 2 - 70, canvas.height / 2 + 30, "#FFD700", 20);
  drawText("PRESS SPACE TO RESTART", canvas.width / 2 - 110, canvas.height / 2 + 60, "white", 16);
};

let drawWinScreen = () => {
  canvasContext.fillStyle = "rgba(0, 0, 0, 0.8)";
  canvasContext.fillRect(0, 0, canvas.width, canvas.height);
  drawText("YOU WIN!", canvas.width / 2 - 60, canvas.height / 2 - 10, "#00FF00", 32);
  drawText("FINAL SCORE: " + score, canvas.width / 2 - 70, canvas.height / 2 + 30, "#FFD700", 20);
  drawText("PRESS SPACE TO PLAY AGAIN", canvas.width / 2 - 130, canvas.height / 2 + 60, "white", 16);
};

let checkWin = () => {
  for (let i = 0; i < map.length; i++) {
    for (let j = 0; j < map[0].length; j++) {
      if (map[i][j] == 2) {
        return false;
      }
    }
  }
  return true;
};

let createNewPacman = () => {
  pacman = new Pacman(
    oneBlockSize,
    oneBlockSize,
    oneBlockSize,
    oneBlockSize,
    oneBlockSize / 5
  );
};

let resetGame = () => {
  score = 0;
  lives = 3;
  map = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1],
    [2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2],
    [1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 0, 0, 0, 0],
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
  createNewPacman();
  createGhosts();
};

let ghosts = [
  new Ghost(9 * oneBlockSize, 10 * oneBlockSize, oneBlockSize, oneBlockSize, oneBlockSize / 5, 2 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7),
  new Ghost(10 * oneBlockSize, 10 * oneBlockSize, oneBlockSize, oneBlockSize, oneBlockSize / 5, 0 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7),
  new Ghost(11 * oneBlockSize, 10 * oneBlockSize, oneBlockSize, oneBlockSize, oneBlockSize / 5, 1 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7)
];

let createGhosts = () => {
  ghosts = [
    new Ghost(9 * oneBlockSize, 10 * oneBlockSize, oneBlockSize, oneBlockSize, oneBlockSize / 5, 2 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7),
    new Ghost(10 * oneBlockSize, 10 * oneBlockSize, oneBlockSize, oneBlockSize, oneBlockSize / 5, 0 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7),
    new Ghost(11 * oneBlockSize, 10 * oneBlockSize, oneBlockSize, oneBlockSize, oneBlockSize / 5, 1 * oneBlockSize, 0 * oneBlockSize, oneBlockSize, oneBlockSize, 7)
  ];
};

createNewPacman()
gameLoop();

window.addEventListener("keydown", (event) => {
    let k = event.keyCode;

    if (k == 32) {
        if (gameState === "start" || gameState === "gameover" || gameState === "win") {
            resetGame();
            gameState = "playing";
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
