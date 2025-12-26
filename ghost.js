class Ghost {
  constructor(x, y, width, height, speed, imageX, imageY, imageWidth, imageHeight, range, color) {
    this.x = x;
    this.y = y;
    this.startX = x;
    this.startY = y;
    this.width = width;
    this.height = height;
    this.baseSpeed = speed;
    this.speed = speed;
    this.direction = DIRECTION_RIGHT;
    this.imageX = imageX;
    this.imageY = imageY;
    this.imageWidth = imageWidth;
    this.imageHeight = imageHeight;
    this.range = range;
    this.randomTargetIndex = parseInt(Math.random() * 4);
    this.randomTarget = this.getRandomTarget();
    this.frightened = false;
    this.color = color;
  }

  isInRange() {
    let xDistance = Math.abs(pacman.getMapX() - this.x / oneBlockSize);
    let yDistance = Math.abs(pacman.getMapY() - this.y / oneBlockSize);
    
    return xDistance + yDistance <= this.range;
  }

  moveProcess() {
    if (this.frightened) {
      this.speed = this.baseSpeed * 0.6;
    } else {
      this.speed = this.baseSpeed;
    }
    
    let prevX = this.x;
    let prevY = this.y;
    
    this.moveForwards();
    
    if (this.checkCollision()) {
      this.x = prevX;
      this.y = prevY;
      this.changeDirectionIfPossible();
      this.moveForwards();
    }
  }



  moveBackwards() {
    switch (this.direction) {
      case DIRECTION_RIGHT:
        this.x -= this.speed;
        break;
      case DIRECTION_UP:
        this.y += this.speed;
        break;
      case DIRECTION_LEFT:
        this.x += this.speed;
        break;
      case DIRECTION_BOTTOM:
        this.y -= this.speed;
        break;
    }
  }

  moveForwards() {
    let borderWidth = oneBlockSize / 2;
    let mazeWidth = map[0].length * oneBlockSize;
    let mazeHeight = map.length * oneBlockSize;
    
    switch (this.direction) {
      case DIRECTION_RIGHT:
        if (this.x + this.speed < mazeWidth + borderWidth - this.width) {
          this.x += this.speed;
        }
        break;
      case DIRECTION_UP:
        if (this.y - this.speed > -borderWidth) {
          this.y -= this.speed;
        }
        break;
      case DIRECTION_LEFT:
        if (this.x - this.speed > -borderWidth) {
          this.x -= this.speed;
        }
        break;
      case DIRECTION_BOTTOM:
        if (this.y + this.speed < mazeHeight + borderWidth - this.height) {
          this.y += this.speed;
        }
        break;
    }
  }

  checkCollision() {
    let isCollided = false;
    let borderWidth = oneBlockSize / 2;
    let mazeWidth = map[0].length * oneBlockSize;
    let mazeHeight = map.length * oneBlockSize;
    
    if (this.x < -borderWidth || this.y < -borderWidth || 
        this.x + this.width > mazeWidth + borderWidth || 
        this.y + this.height > mazeHeight + borderWidth) {
      return true;
    }
    
    let left = parseInt(this.x / oneBlockSize);
    let right = parseInt((this.x + this.width - 0.1) / oneBlockSize);
    let top = parseInt(this.y / oneBlockSize);
    let bottom = parseInt((this.y + this.height - 0.1) / oneBlockSize);
    
    for (let i = top; i <= bottom; i++) {
      for (let j = left; j <= right; j++) {
        if (map[i] && map[i][j] == 1) {
          isCollided = true;
        }
      }
    }
    
    return isCollided;
  }

  checkGhostCollision() {
    let xDistance = Math.abs(pacman.getMapX() - this.x / oneBlockSize);
    let yDistance = Math.abs(pacman.getMapY() - this.y / oneBlockSize);
    
    return xDistance < 1 && yDistance < 1;
  }

  changeDirectionIfPossible() {
    let mapX = parseInt(this.x / oneBlockSize);
    let mapY = parseInt(this.y / oneBlockSize);
    let possibleDirections = [];
    
    if (this.canMoveInDirection(mapX, mapY, DIRECTION_RIGHT) && this.direction !== DIRECTION_LEFT) {
      possibleDirections.push(DIRECTION_RIGHT);
    }
    if (this.canMoveInDirection(mapX, mapY, DIRECTION_UP) && this.direction !== DIRECTION_BOTTOM) {
      possibleDirections.push(DIRECTION_UP);
    }
    if (this.canMoveInDirection(mapX, mapY, DIRECTION_LEFT) && this.direction !== DIRECTION_RIGHT) {
      possibleDirections.push(DIRECTION_LEFT);
    }
    if (this.canMoveInDirection(mapX, mapY, DIRECTION_BOTTOM) && this.direction !== DIRECTION_UP) {
      possibleDirections.push(DIRECTION_BOTTOM);
    }
    
    if (possibleDirections.length > 0) {
      if (this.frightened) {
        this.direction = possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
      } else {
        this.direction = this.getBestDirection(possibleDirections, mapX, mapY);
      }
    }
  }

  getBestDirection(possibleDirections, mapX, mapY) {
    let target = this.getTarget();
    let bestDirection = possibleDirections[0];
    let bestDistance = Infinity;
    
    for (let dir of possibleDirections) {
      let newX = mapX;
      let newY = mapY;
      
      if (dir === DIRECTION_RIGHT) newX++;
      else if (dir === DIRECTION_LEFT) newX--;
      else if (dir === DIRECTION_UP) newY--;
      else if (dir === DIRECTION_BOTTOM) newY++;
      
      let distance = Math.abs(newX - target.x) + Math.abs(newY - target.y);
      
      if (distance < bestDistance) {
        bestDistance = distance;
        bestDirection = dir;
      }
    }
    
    return bestDirection;
  }

  getTarget() {
    let targetX = pacman.getMapX();
    let targetY = pacman.getMapY();
    
    if (this.color === "red") {
      return new MapTarget(targetX, targetY);
    } else if (this.color === "pink") {
      let dirX = 0, dirY = 0;
      if (pacman.direction === DIRECTION_RIGHT) dirX = 4;
      else if (pacman.direction === DIRECTION_LEFT) dirX = -4;
      else if (pacman.direction === DIRECTION_UP) dirY = -4;
      else if (pacman.direction === DIRECTION_BOTTOM) dirY = 4;
      return new MapTarget(targetX + dirX, targetY + dirY);
    } else if (this.color === "cyan") {
      let redGhost = ghosts[0];
      let targetX2 = pacman.getMapX() * 2 - redGhost.getMapX();
      let targetY2 = pacman.getMapY() * 2 - redGhost.getMapY();
      return new MapTarget(targetX2, targetY2);
    } else if (this.color === "orange") {
      let dist = Math.abs(this.x / oneBlockSize - pacman.getMapX()) + Math.abs(this.y / oneBlockSize - pacman.getMapY());
      if (dist > 8) {
        return new MapTarget(targetX, targetY);
      } else {
        return new MapTarget(0, map.length - 1);
      }
    }
    
    return new MapTarget(targetX, targetY);
  }

  getMapX() {
    return parseInt(this.x / oneBlockSize);
  }

  getMapY() {
    return parseInt(this.y / oneBlockSize);
  }

  canMoveInDirection(x, y, direction) {
    let newX = x;
    let newY = y;
    
    if (direction === DIRECTION_LEFT) {
      newX = x - 1;
    } else if (direction === DIRECTION_RIGHT) {
      newX = x + 1;
    } else if (direction === DIRECTION_UP) {
      newY = y - 1;
    } else if (direction === DIRECTION_BOTTOM) {
      newY = y + 1;
    }
    
    if (newY < 0 || newY >= map.length || newX < 0 || newX >= map[0].length) {
      return false;
    }
    
    return map[newY][newX] !== 1;
  }

  calculateNewDirection(map, x, y, direction) {
    let newDirection = direction;
    let count = 0;
    let startX = x;
    let startY = y;
    
    if (direction == DIRECTION_LEFT) {
      while (map[y][x] != 1) {
        x--;
        count++;
      }
      newDirection = DIRECTION_LEFT;
    } else if (direction == DIRECTION_RIGHT) {
      while (map[y][x] != 1) {
        x++;
        count++;
      }
      newDirection = DIRECTION_RIGHT;
    } else if (direction == DIRECTION_UP) {
      while (map[y][x] != 1) {
        y--;
        count++;
      }
      newDirection = DIRECTION_UP;
    } else if (direction == DIRECTION_BOTTOM) {
      while (map[y][x] != 1) {
        y++;
        count++;
      }
      newDirection = DIRECTION_BOTTOM;
    }
    
    return newDirection;
  }

  update() {
    if (this.interval == null) {
      return;
    }
    
    this.interval -= 1;
    
    if (this.interval == 0) {
      if (this.randomTargetIndex === 0) {
        this.randomTarget = this.getRandomTarget();
      }
      
      if (this.movingBeforeRandomTarget !== this.randomTarget) {
        if (this.movingBeforeRandomTarget !== null) {
          this.randomTarget = this.movingBeforeRandomTarget;
        } else {
          this.randomTarget = this.getRandomTarget();
        }
      }
      
      this.randomTargetIndex--;
      this.movingBeforeRandomTarget = this.randomTarget;
    }
  }

  getRandomTarget() {
    let randomTargetIndex = parseInt(Math.random() * 4);
    this.randomTargetIndex = randomTargetIndex;
    
    if (randomTargetIndex == 0) {
      return new MapTarget(pacman.getMapX(), pacman.getMapY());
    } else if (randomTargetIndex == 1) {
      return new MapTarget(10, 10);
    } else if (randomTargetIndex == 2) {
      return new MapTarget(1, 1);
    } else {
      return new MapTarget(20, 20);
    }
  }

  draw() {
    if (this.frightened) {
      if (powerModeTimer < 120 && Math.floor(powerModeTimer / 10) % 2 === 0) {
        canvasContext.fillStyle = "#FFFFFF";
      } else {
        canvasContext.fillStyle = "#0000FF";
      }
      canvasContext.beginPath();
      canvasContext.arc(
        this.x + oneBlockSize / 2,
        this.y + oneBlockSize / 2,
        oneBlockSize / 2 - 2,
        0,
        Math.PI * 2
      );
      canvasContext.fill();
    } else {
      canvasContext.drawImage(
        ghostFrames,
        this.imageX,
        this.imageY,
        this.imageWidth,
        this.imageHeight,
        this.x,
        this.y,
        this.width,
        this.height
      );
    }
  }

  setFrightened(value) {
    this.frightened = value;
    if (value) {
      let tempDirection = this.direction;
      if (tempDirection === DIRECTION_RIGHT) this.direction = DIRECTION_LEFT;
      else if (tempDirection === DIRECTION_LEFT) this.direction = DIRECTION_RIGHT;
      else if (tempDirection === DIRECTION_UP) this.direction = DIRECTION_BOTTOM;
      else if (tempDirection === DIRECTION_BOTTOM) this.direction = DIRECTION_UP;
    }
  }

  resetPosition() {
    this.x = this.startX;
    this.y = this.startY;
    this.frightened = false;
    this.speed = this.baseSpeed;
  }
}

class MapTarget {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}

