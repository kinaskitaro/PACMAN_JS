class Pacman {
  constructor(x, y, width, height, speed) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.speed = speed;
    this.direction = DIRECTION_RIGHT;
    this.nextDirection = this.direction;
    this.currentFrame = 1;
    this.frameCount = 7;

    setInterval(() => {
      this.changeAnimation();
    }, 50);
  }

  moveProcess() {
    this.changeDirectionIfPossible();
    this.moveForwards();
    if (this.checkCollision()) {
      this.moveBackwards();
      return;
    }
  }

  eat() {
    let i = this.getMapY();
    let j = this.getMapX();
    
    if (map[i][j] == 2) {
      map[i][j] = 0;
      score += 10 * level;
      createParticles(this.x + oneBlockSize / 2, this.y + oneBlockSize / 2, "#FFB8AE");
      playSound("eat");
    } else if (map[i][j] == 3) {
      map[i][j] = 0;
      score += 50 * level;
      createParticles(this.x + oneBlockSize / 2, this.y + oneBlockSize / 2, "#FFD700");
      powerMode = true;
      powerModeTimer = Math.max(300, 600 - level * 30);
      ghostsEaten = 0;
      ghosts.forEach(ghost => ghost.setFrightened(true));
      playSound("power");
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
    
    let walls = [DIRECTION_LEFT, DIRECTION_UP, DIRECTION_RIGHT, DIRECTION_BOTTOM];
    
    for (let i = top; i <= bottom; i++) {
      for (let j = left; j <= right; j++) {
        if (map[i] && map[i][j] == 1) {
          isCollided = true;
        }
      }
    }
    
    return isCollided;
  }

  checkGhostCollision() {}

  changeDirectionIfPossible() {
    if(this.direction == this.nextDirection) return

    let tempDirection = this.direction;
    this.direction = this.nextDirection;
    this.moveForwards()
    if(this.checkCollision()) {
        this.moveBackwards();
        this.direction = tempDirection
    }else {
        this.moveBackwards();
    }
  }

  changeAnimation() {
    this.currentFrame =
      this.currentFrame == this.frameCount ? 1 : this.currentFrame + 1;
  }

  draw() {
    canvasContext.save();
    canvasContext.translate(
      this.x + oneBlockSize / 2,
      this.y + oneBlockSize / 2
    );
    canvasContext.rotate((this.direction * 90 * Math.PI) / 180);

    canvasContext.translate(
      -this.x - oneBlockSize / 2,
      -this.y - oneBlockSize / 2
    );

    canvasContext.drawImage(
      pacmanFrames,
      (this.currentFrame - 1) * oneBlockSize,
      0,
      oneBlockSize,
      oneBlockSize,
      this.x,
      this.y,
      this.width,
      this.height
    );
    canvasContext.restore();
  }

  getMapX() {
    return parseInt(this.x / oneBlockSize);
  }

  getMapY() {
    return parseInt(this.y / oneBlockSize);
  }

  getMapXRightSide() {
    return parseInt((this.x + this.width - 1) / oneBlockSize);
  }

  getMapYRightSide() {
    return parseInt((this.y + this.height - 1) / oneBlockSize);
  }
}
