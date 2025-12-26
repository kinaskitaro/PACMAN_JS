class Ghost {
  constructor(x, y, width, height, speed, imageX, imageY, imageWidth, imageHeight, range) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.speed = speed;
    this.direction = DIRECTION_RIGHT;
    this.imageX = imageX;
    this.imageY = imageY;
    this.imageWidth = imageWidth;
    this.imageHeight = imageHeight;
    this.range = range;
    this.randomTargetIndex = parseInt(Math.random() * 4);
    this.randomTarget = this.getRandomTarget();
  }

  isInRange() {
    let xDistance = Math.abs(pacman.getMapX() - this.x / oneBlockSize);
    let yDistance = Math.abs(pacman.getMapY() - this.y / oneBlockSize);
    
    return xDistance + yDistance <= this.range;
  }

  moveProcess() {
    if (this.isInRange()) {
      this.changeDirectionIfPossible();
      this.moveForwards();
      if (this.checkCollision()) {
        this.moveBackwards();
      }
    } else {
      this.moveForwards();
      this.update();
      if (this.checkCollision()) {
        this.moveBackwards();
      }
    }
  }

  eat() {
    for (let i = 0; i < map.length; i++) {
      for (let j = 0; j < map[0].length; j++) {
        if (map[i][j] == 2) {
          map[i][j] = 0;
        }
      }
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
    switch (this.direction) {
      case DIRECTION_RIGHT:
        this.x += this.speed;
        break;
      case DIRECTION_UP:
        this.y -= this.speed;
        break;
      case DIRECTION_LEFT:
        this.x -= this.speed;
        break;
      case DIRECTION_BOTTOM:
        this.y += this.speed;
        break;
    }
  }

  checkCollision() {
    let isCollided = false;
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
    let tempDirection = this.direction;
    
    this.direction = this.calculateNewDirection(
      map,
      parseInt(this.x / oneBlockSize),
      parseInt(this.y / oneBlockSize),
      DIRECTION_RIGHT
    );
    
    if (this.direction == tempDirection) {
      this.direction = this.calculateNewDirection(
        map,
        parseInt(this.x / oneBlockSize),
        parseInt(this.y / oneBlockSize),
        DIRECTION_UP
      );
    }
    
    if (this.direction == tempDirection) {
      this.direction = this.calculateNewDirection(
        map,
        parseInt(this.x / oneBlockSize),
        parseInt(this.y / oneBlockSize),
        DIRECTION_LEFT
      );
    }
    
    if (this.direction == tempDirection) {
      this.direction = this.calculateNewDirection(
        map,
        parseInt(this.x / oneBlockSize),
        parseInt(this.y / oneBlockSize),
        DIRECTION_BOTTOM
      );
    }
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
    this.randomTargetIndex = this.randomTargetIndex;
    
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

class MapTarget {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}