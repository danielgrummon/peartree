import { Component, OnInit, OnDestroy, ViewChild, ElementRef, HostListener, output } from '@angular/core';

interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  row: number;
}

interface Snake extends GameObject {
  direction: number;
  relativeX: number;
}

interface Alligator {
  goalIndex: number;
  active: boolean;
  timer: number;
}

interface FemaleFrog {
  goalIndex: number;
  timer: number;
  active: boolean;
}

@Component({
  selector: 'app-hopper',
  templateUrl: './hopper.html',
  styleUrls: ['./hopper.css'],
  standalone: true
})
export class Hopper implements OnInit, OnDestroy {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  exitGame = output<void>();

  private ctx!: CanvasRenderingContext2D;
  private animationId: number = 0;
  private audioContext!: AudioContext;

  // Canvas dimensions
  readonly CANVAS_WIDTH = 896;
  readonly CANVAS_HEIGHT = 512;
  readonly CELL_SIZE = 32;
  readonly FROG_SIZE = 24;

  // Game state
  score = 0;
  lives = 3;
  level = 1;
  gameOver = false;
  gameWon = false;

  // Player
  frogX = 13 * this.CELL_SIZE + 4; // Column 13, centered
  frogY = 15 * this.CELL_SIZE + 4; // Row 15 (bottom row)

  // Goals
  goals: boolean[] = [false, false, false, false, false];

  // Obstacles
  cars: GameObject[] = [];
  logs: GameObject[] = [];
  turtles: GameObject[] = [];
  snakes: Snake[] = [];
  alligators: Alligator[] = [];
  femaleFrog: FemaleFrog | null = null;

  constructor() {}

  ngOnInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;

    // Initialize audio
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

    this.initGame();
    this.gameLoop();
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent): void {
    // Resume audio context on first user interaction
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    if (this.gameOver || this.gameWon) {
      if (event.key === 'Enter') {
        this.restartGame();
      }
      return;
    }

    // Cheat code for testing
    if (event.key === 'n' || event.key === 'N') {
      this.nextLevel();
      return;
    }

    const oldX = this.frogX;
    const oldY = this.frogY;

    switch (event.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.frogY = Math.max(0, this.frogY - this.CELL_SIZE);
        if (this.frogY < oldY) {
          this.score += 10;
        }
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.frogY = Math.min(this.CANVAS_HEIGHT - this.FROG_SIZE, this.frogY + this.CELL_SIZE);
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.frogX = Math.max(0, this.frogX - this.CELL_SIZE);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.frogX = Math.min(this.CANVAS_WIDTH - this.FROG_SIZE, this.frogX + this.CELL_SIZE);
        break;
    }

    if (oldX !== this.frogX || oldY !== this.frogY) {
      this.playSound('hop');
      event.preventDefault();
    }
  }


  private initGame(): void {
    this.score = 0;
    this.lives = 3;
    this.level = 1;
    this.gameOver = false;
    this.gameWon = false;
    this.goals = [false, false, false, false, false];
    this.resetFrog();
    this.initObstacles();
  }

  private resetFrog(): void {
    this.frogX = 13 * this.CELL_SIZE + 4;
    this.frogY = 15 * this.CELL_SIZE + 4;
  }

  private initObstacles(): void {
    const speedMultiplier = 0.3 + (this.level - 1) * 0.15;

    // Cars
    this.cars = [];
    // Row 9
    for (let i = 0; i < 4; i++) {
      this.cars.push({
        x: i * 224,
        y: 9 * this.CELL_SIZE,
        width: 48,
        height: this.CELL_SIZE,
        speed: 2 * speedMultiplier,
        row: 9
      });
    }
    // Row 10
    for (let i = 0; i < 4; i++) {
      this.cars.push({
        x: i * 224,
        y: 10 * this.CELL_SIZE,
        width: 40,
        height: this.CELL_SIZE,
        speed: -1.5 * speedMultiplier,
        row: 10
      });
    }
    // Row 11
    for (let i = 0; i < 3; i++) {
      this.cars.push({
        x: i * 298,
        y: 11 * this.CELL_SIZE,
        width: 56,
        height: this.CELL_SIZE,
        speed: 3 * speedMultiplier,
        row: 11
      });
    }
    // Row 12
    for (let i = 0; i < 4; i++) {
      this.cars.push({
        x: i * 224,
        y: 12 * this.CELL_SIZE,
        width: 40,
        height: this.CELL_SIZE,
        speed: -2.5 * speedMultiplier,
        row: 12
      });
    }
    // Row 13
    for (let i = 0; i < 4; i++) {
      this.cars.push({
        x: i * 224,
        y: 13 * this.CELL_SIZE,
        width: 48,
        height: this.CELL_SIZE,
        speed: 1.5 * speedMultiplier,
        row: 13
      });
    }

    // Logs
    this.logs = [];
    // Row 3
    for (let i = 0; i < 3; i++) {
      this.logs.push({
        x: i * 298,
        y: 3 * this.CELL_SIZE,
        width: 128,
        height: this.CELL_SIZE,
        speed: 1.5 * speedMultiplier,
        row: 3
      });
    }
    // Row 4
    for (let i = 0; i < 3; i++) {
      this.logs.push({
        x: i * 298,
        y: 4 * this.CELL_SIZE,
        width: 160,
        height: this.CELL_SIZE,
        speed: -2 * speedMultiplier,
        row: 4
      });
    }
    // Row 6
    for (let i = 0; i < 4; i++) {
      this.logs.push({
        x: i * 224,
        y: 6 * this.CELL_SIZE,
        width: 96,
        height: this.CELL_SIZE,
        speed: 2.5 * speedMultiplier,
        row: 6
      });
    }

    // Turtles
    this.turtles = [];
    // Row 5
    for (let i = 0; i < 4; i++) {
      this.turtles.push({
        x: i * 224,
        y: 5 * this.CELL_SIZE,
        width: 72,
        height: this.CELL_SIZE,
        speed: -1 * speedMultiplier,
        row: 5
      });
    }
    // Row 7
    for (let i = 0; i < 4; i++) {
      this.turtles.push({
        x: i * 224,
        y: 7 * this.CELL_SIZE,
        width: 80,
        height: this.CELL_SIZE,
        speed: 1.8 * speedMultiplier,
        row: 7
      });
    }

    // Snakes (level 2+)
    this.snakes = [];
    if (this.level >= 2) {
      // Add snakes to some logs in row 4
      const row4Logs = this.logs.filter(log => log.row === 4);
      row4Logs.forEach((log, index) => {
        if (index % 2 === 0) {
          this.snakes.push({
            x: log.x + 20,
            y: log.y,
            width: 24,
            height: 24,
            speed: log.speed,
            row: 4,
            direction: 1,
            relativeX: 20
          });
        }
      });
    }

    // Alligators (level 3+)
    this.alligators = [];
    if (this.level >= 3) {
      const numAlligators = this.level >= 4 ? 2 : 1;
      for (let i = 0; i < numAlligators; i++) {
        this.alligators.push({
          goalIndex: i,
          active: true,
          timer: 0
        });
      }
    }

    // Female frog (30% chance level 2+)
    this.femaleFrog = null;
    if (this.level >= 2 && Math.random() < 0.3) {
      const emptyGoals = this.goals.map((g, i) => g ? -1 : i).filter(i => i >= 0);
      if (emptyGoals.length > 0) {
        const randomGoal = emptyGoals[Math.floor(Math.random() * emptyGoals.length)];
        this.femaleFrog = {
          goalIndex: randomGoal,
          timer: 600,
          active: true
        };
      }
    }
  }

  private gameLoop = (): void => {
    this.update();
    this.render();
    this.animationId = requestAnimationFrame(this.gameLoop);
  }

  private update(): void {
    if (this.gameOver || this.gameWon) return;

    const speedMultiplier = 0.3 + (this.level - 1) * 0.15;

    // Update cars
    this.cars.forEach(car => {
      car.x += car.speed;
      if (car.speed > 0 && car.x > this.CANVAS_WIDTH) {
        car.x = -car.width;
      } else if (car.speed < 0 && car.x < -car.width) {
        car.x = this.CANVAS_WIDTH;
      }
    });

    // Update logs
    this.logs.forEach(log => {
      log.x += log.speed;
      if (log.speed > 0 && log.x > this.CANVAS_WIDTH) {
        log.x = -log.width;
      } else if (log.speed < 0 && log.x < -log.width) {
        log.x = this.CANVAS_WIDTH;
      }
    });

    // Update turtles
    this.turtles.forEach(turtle => {
      turtle.x += turtle.speed;
      if (turtle.speed > 0 && turtle.x > this.CANVAS_WIDTH) {
        turtle.x = -turtle.width;
      } else if (turtle.speed < 0 && turtle.x < -turtle.width) {
        turtle.x = this.CANVAS_WIDTH;
      }
    });

    // Update snakes
    this.snakes.forEach(snake => {
      const log = this.logs.find(l => l.row === snake.row);
      if (log) {
        snake.x = log.x + snake.relativeX;
        snake.relativeX += snake.direction * 0.5;
        if (snake.relativeX > log.width - 30 || snake.relativeX < 10) {
          snake.direction *= -1;
        }
      }
    });

    // Update alligators
    this.alligators.forEach(alligator => {
      alligator.timer++;
      if (alligator.active && alligator.timer > 120) {
        alligator.active = false;
        alligator.timer = 0;
      } else if (!alligator.active && alligator.timer > 180) {
        alligator.active = true;
        alligator.timer = 0;
      }
    });

    // Update female frog
    if (this.femaleFrog && this.femaleFrog.active) {
      this.femaleFrog.timer--;
      if (this.femaleFrog.timer <= 0) {
        this.femaleFrog.active = false;
        this.femaleFrog = null;
      }
    }

    // Check collisions
    this.checkCollisions();
  }

  private checkCollisions(): void {
    const frogRow = Math.floor((this.frogY + this.FROG_SIZE / 2) / this.CELL_SIZE);

    // Check goal area (rows 0-1)
    if (frogRow <= 1) {
      this.checkGoalCollision();
      return;
    }

    // Check water section (rows 3-7)
    if (frogRow >= 3 && frogRow <= 7) {
      let onPlatform = false;

      // Check logs
      for (const log of this.logs) {
        if (log.row === frogRow && this.isColliding(this.frogX, this.frogY, this.FROG_SIZE, this.FROG_SIZE, log)) {
          this.frogX += log.speed;
          this.frogX = Math.max(0, Math.min(this.CANVAS_WIDTH - this.FROG_SIZE, this.frogX));
          onPlatform = true;
          break;
        }
      }

      // Check turtles
      if (!onPlatform) {
        for (const turtle of this.turtles) {
          if (turtle.row === frogRow && this.isColliding(this.frogX, this.frogY, this.FROG_SIZE, this.FROG_SIZE, turtle)) {
            this.frogX += turtle.speed;
            this.frogX = Math.max(0, Math.min(this.CANVAS_WIDTH - this.FROG_SIZE, this.frogX));
            onPlatform = true;
            break;
          }
        }
      }

      // Check snakes
      for (const snake of this.snakes) {
        if (snake.row === frogRow && this.isColliding(this.frogX, this.frogY, this.FROG_SIZE, this.FROG_SIZE, snake)) {
          this.die();
          return;
        }
      }

      if (!onPlatform) {
        this.die();
        return;
      }
    }

    // Check road section (rows 9-13)
    if (frogRow >= 9 && frogRow <= 13) {
      for (const car of this.cars) {
        if (car.row === frogRow && this.isColliding(this.frogX, this.frogY, this.FROG_SIZE, this.FROG_SIZE, car)) {
          this.die();
          return;
        }
      }
    }
  }

  private checkGoalCollision(): void {
    const goalSlots = [
      { x: 64, y: 40, width: 96, height: 32, index: 0 },
      { x: 224, y: 40, width: 96, height: 32, index: 1 },
      { x: 384, y: 40, width: 96, height: 32, index: 2 },
      { x: 544, y: 40, width: 96, height: 32, index: 3 },
      { x: 704, y: 40, width: 96, height: 32, index: 4 }
    ];

    for (const slot of goalSlots) {
      if (this.isColliding(this.frogX, this.frogY, this.FROG_SIZE, this.FROG_SIZE, slot)) {
        // Check if goal already completed
        if (this.goals[slot.index]) {
          this.die();
          return;
        }

        // Check for alligator
        const alligator = this.alligators.find(a => a.goalIndex === slot.index && a.active);
        if (alligator) {
          this.die();
          return;
        }

        // Check for female frog bonus
        if (this.femaleFrog && this.femaleFrog.active && this.femaleFrog.goalIndex === slot.index) {
          this.score += 500;
          this.playSound('bonus');
          this.femaleFrog.active = false;
          this.femaleFrog = null;
        }

        // Complete goal
        this.goals[slot.index] = true;
        this.score += 100;
        this.playSound('goal');
        this.resetFrog();

        // Check if all goals completed
        if (this.goals.every(g => g)) {
          this.nextLevel();
        }

        return;
      }
    }

    // If in goal area but not in a slot, die
    this.die();
  }

  private isColliding(x1: number, y1: number, w1: number, h1: number, obj: GameObject | { x: number, y: number, width: number, height: number }): boolean {
    return x1 < obj.x + obj.width &&
           x1 + w1 > obj.x &&
           y1 < obj.y + obj.height &&
           y1 + h1 > obj.y;
  }

  private die(): void {
    this.lives--;
    this.playSound('death');

    if (this.lives <= 0) {
      this.gameOver = true;
      this.playSound('gameOver');
    } else {
      this.resetFrog();
    }
  }

  private nextLevel(): void {
    this.level++;
    this.goals = [false, false, false, false, false];
    this.resetFrog();
    this.initObstacles();
    this.playSound('levelUp');
  }

  private restartGame(): void {
    this.initGame();
  }

  exitToMenu(): void {
    this.exitGame.emit();
  }

  private render(): void {
    // Clear canvas with transparency
    this.ctx.clearRect(0, 0, this.CANVAS_WIDTH, this.CANVAS_HEIGHT);

    // Draw water (rows 3-7, extended upward to touch green) - dark UV blue
    this.ctx.fillStyle = '#004080';
    this.ctx.fillRect(0, 2.25 * this.CELL_SIZE, this.CANVAS_WIDTH, 5 * this.CELL_SIZE + (0.75 * this.CELL_SIZE));

    // Draw grass (rows 0-2 for UI and lily pads, 8, 14) - dark green
    this.ctx.fillStyle = '#003300';
    this.ctx.fillRect(0, 0, this.CANVAS_WIDTH, 2.25 * this.CELL_SIZE);
    this.ctx.fillRect(0, 8 * this.CELL_SIZE, this.CANVAS_WIDTH, this.CELL_SIZE);
    this.ctx.fillRect(0, 14 * this.CELL_SIZE, this.CANVAS_WIDTH, this.CELL_SIZE);

    // Draw road (rows 9-13)
    this.ctx.fillStyle = '#1a0a2e';
    for (let row = 9; row <= 13; row++) {
      this.ctx.fillRect(0, row * this.CELL_SIZE, this.CANVAS_WIDTH, this.CELL_SIZE);
    }

    // Draw goal slots
    this.drawGoals();

    // Draw logs (with vertical padding) - dark brown
    this.ctx.fillStyle = '#3d2817';
    this.logs.forEach(log => {
      this.ctx.fillRect(log.x, log.y + 4, log.width, log.height - 8);
    });

    // Draw turtles (with vertical padding) - darker green for night scene
    this.ctx.fillStyle = '#2d5a3d';
    this.turtles.forEach(turtle => {
      this.ctx.fillRect(turtle.x, turtle.y + 4, turtle.width, turtle.height - 8);
    });

    // Draw snakes
    this.snakes.forEach(snake => {
      this.drawSnake(snake);
    });

    // Draw cars (with vertical padding)
    this.cars.forEach((car, index) => {
      const colors = ['#FF0055', '#FF00AA', '#9D00FF', '#BF00FF'];
      const color = colors[index % colors.length];
      this.ctx.fillStyle = color;
      this.ctx.fillRect(car.x, car.y + 4, car.width, car.height - 8);
    });

    // Draw frog - darker lime for night scene
    this.ctx.fillStyle = '#4d9900';
    this.ctx.fillRect(this.frogX, this.frogY, this.FROG_SIZE, this.FROG_SIZE);

    // Draw UI
    this.drawUI();

    // Draw overlays
    if (this.gameOver) {
      this.drawGameOver();
    } else if (this.gameWon) {
      this.drawGameWon();
    }
  }

  private drawGoals(): void {
    const goalSlots = [
      { x: 64, y: 40, index: 0 },
      { x: 224, y: 40, index: 1 },
      { x: 384, y: 40, index: 2 },
      { x: 544, y: 40, index: 3 },
      { x: 704, y: 40, index: 4 }
    ];

    goalSlots.forEach(slot => {
      // Check for alligator
      const alligator = this.alligators.find(a => a.goalIndex === slot.index);

      // Check for female frog
      const hasFemaleFrog = this.femaleFrog && this.femaleFrog.active && this.femaleFrog.goalIndex === slot.index;

      if (this.goals[slot.index]) {
        this.ctx.fillStyle = '#4d9900';
      } else if (alligator?.active) {
        this.ctx.fillStyle = '#006600';
        this.ctx.fillRect(slot.x, slot.y, 96, 48);
        this.drawAlligator(slot.x + 36, slot.y + 12);
        return;
      } else if (hasFemaleFrog) {
        this.ctx.fillStyle = '#FF00AA';
        this.ctx.fillRect(slot.x, slot.y, 96, 48);

        // Flashing border when time running low
        if (this.femaleFrog!.timer < 180 && Math.floor(this.femaleFrog!.timer / 10) % 2 === 0) {
          this.ctx.strokeStyle = '#FFD700';
          this.ctx.lineWidth = 3;
          this.ctx.strokeRect(slot.x, slot.y, 96, 48);
        }

        this.drawFemaleFrog(slot.x + 36, slot.y + 12);
        return;
      } else {
        this.ctx.fillStyle = '#006600';
      }

      this.ctx.fillRect(slot.x, slot.y, 96, 48);
    });
  }

  private drawSnake(snake: Snake): void {
    // Body - darker orange-brown for night scene
    this.ctx.fillStyle = '#8b4513';
    this.ctx.fillRect(snake.x, snake.y + 4, snake.width - 6, 16);

    // Head - darker red
    this.ctx.fillStyle = '#8b0000';
    this.ctx.fillRect(snake.x + snake.width - 8, snake.y + 2, 8, 20);

    // Eyes - bright gold still visible at night
    this.ctx.fillStyle = '#FFD700';
    this.ctx.fillRect(snake.x + snake.width - 6, snake.y + 6, 2, 2);
    this.ctx.fillRect(snake.x + snake.width - 6, snake.y + 14, 2, 2);
  }

  private drawAlligator(x: number, y: number): void {
    // Body - darker green for night scene
    this.ctx.fillStyle = '#1a4d2e';
    this.ctx.fillRect(x, y, 24, 24);

    // Eyes
    this.ctx.fillStyle = '#FF0055';
    this.ctx.fillRect(x + 4, y + 4, 4, 4);
    this.ctx.fillRect(x + 16, y + 4, 4, 4);

    // Teeth
    this.ctx.fillStyle = '#00F0FF';
    this.ctx.fillRect(x + 6, y + 18, 3, 4);
    this.ctx.fillRect(x + 15, y + 18, 3, 4);
  }

  private drawFemaleFrog(x: number, y: number): void {
    // Body
    this.ctx.fillStyle = '#FF00AA';
    this.ctx.fillRect(x, y, 24, 24);

    // Accent
    this.ctx.fillStyle = '#BF00FF';
    this.ctx.fillRect(x + 6, y + 6, 12, 12);

    // Bow
    this.ctx.fillStyle = '#FF0055';
    this.ctx.fillRect(x + 8, y + 2, 8, 4);
    this.ctx.fillRect(x + 11, y, 2, 6);
  }

  private drawUI(): void {
    this.ctx.font = 'bold 18px "Courier New", monospace';

    // Score - UV Violet
    this.ctx.fillStyle = '#BF00FF';
    this.ctx.fillText(`SCORE: ${this.score}`, 20, 25);

    // Lives - UV Pink
    this.ctx.fillStyle = '#FF00AA';
    this.ctx.fillText(`LIVES: ${this.lives}`, this.CANVAS_WIDTH / 2 - 60, 25);

    // Level - UV Green
    this.ctx.fillStyle = '#00FF41';
    this.ctx.fillText(`LEVEL: ${this.level}`, this.CANVAS_WIDTH - 150, 25);
  }

  private drawGameOver(): void {
    this.ctx.fillStyle = 'rgba(10, 0, 20, 0.85)';
    this.ctx.fillRect(0, 0, this.CANVAS_WIDTH, this.CANVAS_HEIGHT);

    // Game Over text - UV Red
    this.ctx.fillStyle = '#FF0055';
    this.ctx.font = 'bold 48px "Courier New", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('GAME OVER', this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2 - 40);

    // Final Score - UV Gold
    this.ctx.fillStyle = '#FFD700';
    this.ctx.font = '24px "Courier New", monospace';
    this.ctx.fillText(`Final Score: ${this.score}`, this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2 + 20);

    // Press ENTER - UV Blue
    this.ctx.fillStyle = '#00F0FF';
    this.ctx.fillText('Press ENTER to restart', this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2 + 60);

    this.ctx.textAlign = 'left';
  }

  private drawGameWon(): void {
    this.ctx.fillStyle = 'rgba(10, 0, 20, 0.85)';
    this.ctx.fillRect(0, 0, this.CANVAS_WIDTH, this.CANVAS_HEIGHT);

    // You Win text - darker lime for night scene
    this.ctx.fillStyle = '#4d9900';
    this.ctx.font = 'bold 48px "Courier New", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('YOU WIN!', this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2 - 40);

    // Final Score - UV Gold
    this.ctx.fillStyle = '#FFD700';
    this.ctx.font = '24px "Courier New", monospace';
    this.ctx.fillText(`Final Score: ${this.score}`, this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2 + 20);

    // Press ENTER - UV Blue
    this.ctx.fillStyle = '#00F0FF';
    this.ctx.fillText('Press ENTER to restart', this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2 + 60);

    this.ctx.textAlign = 'left';
  }

  private playSound(type: 'hop' | 'goal' | 'death' | 'levelUp' | 'bonus' | 'gameOver'): void {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);

    switch (type) {
      case 'hop':
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.1);
        break;

      case 'goal':
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.2);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.4);
        break;

      case 'death':
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(80, this.audioContext.currentTime + 0.3);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.6);
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.6);
        break;

      case 'levelUp':
        this.playLevelUpSound();
        return;

      case 'bonus':
        this.playBonusSound();
        return;

      case 'gameOver':
        this.playGameOverSound();
        return;
    }
  }

  private playLevelUpSound(): void {
    const frequencies = [400, 500, 600, 800];
    const durations = [0.15, 0.15, 0.15, 0.3];
    let time = 0;

    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + durations[index]);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + durations[index]);
      }, time * 1000);

      time += durations[index];
    });
  }

  private playBonusSound(): void {
    const frequencies = [800, 1000, 1200, 1500];
    const durations = [0.1, 0.1, 0.1, 0.2];
    let time = 0;

    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + durations[index]);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + durations[index]);
      }, time * 1000);

      time += durations[index];
    });
  }

  private playGameOverSound(): void {
    const frequencies = [300, 250, 200, 150];
    const durations = [0.2, 0.2, 0.2, 0.4];
    let time = 0;

    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + durations[index]);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + durations[index]);
      }, time * 1000);

      time += durations[index];
    });
  }
}
