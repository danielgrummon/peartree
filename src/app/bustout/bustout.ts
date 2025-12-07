import { Component, OnInit, OnDestroy, HostListener, signal, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;
  color: string;
  points: number;
}

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
  radius: number;
}

@Component({
  selector: 'app-bustout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bustout.html',
  styleUrl: './bustout.css'
})
export class Bustout implements OnInit, OnDestroy {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private animationFrameId: number = 0;
  private audioContext!: AudioContext;

  // Game state signals
  gameStarted = signal(false);
  gameOver = signal(false);
  score = signal(0);
  lives = signal(5);
  level = signal(1);

  // Game objects
  private paddle = {
    x: 0,
    y: 0,
    width: 80,
    height: 12,
    speed: 8,
    dx: 0
  };

  private balls: Ball[] = [];
  private bricks: Brick[] = [];

  // Ball configuration
  private readonly BALL_RADIUS = 6;
  private baseSpeed = 4;

  // Brick configuration
  private readonly BRICK_ROWS = 8;
  private readonly BRICK_COLS = 14;
  private readonly BRICK_PADDING = 4;
  private readonly BRICK_HEIGHT = 20;
  private readonly BRICK_TOP_OFFSET = 60;
  private readonly BRICK_LEFT_OFFSET = 4;

  // Color palette
  private readonly BRICK_COLORS = [
    '#D85050',    // Red
    '#E06060',    // Light Red
    '#E88038',    // Orange
    '#F0A848',    // Yellow-Orange
    '#A8C030',    // Yellow-Green
    '#58B850',    // Green
    '#40A0D0',    // Blue
    '#8888D8'     // Light Blue
  ];

  // Keyboard state
  private keys: { [key: string]: boolean } = {};

  ngOnInit(): void {
    setTimeout(() => this.initCanvas(), 0);
    this.initAudio();
  }

  ngOnDestroy(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  private initCanvas(): void {
    this.canvas = this.canvasRef.nativeElement;
    const context = this.canvas.getContext('2d');
    if (!context) {
      console.error('Could not get 2D context');
      return;
    }
    this.ctx = context;
    this.resizeCanvas();
    this.initGame();
    this.gameLoop();
  }

  private initAudio(): void {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }

  private resizeCanvas(): void {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.paddle.x = this.canvas.width / 2 - this.paddle.width / 2;
    this.paddle.y = this.canvas.height - 20 - this.paddle.height;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.resizeCanvas();
    this.createBricks();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    this.keys[event.key] = true;

    if (event.key === ' ' && !this.gameStarted() && !this.gameOver()) {
      event.preventDefault();
      this.gameStarted.set(true);
      this.spawnBall();
      // Resume audio context on first user interaction
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
    }

    if (event.key === 'r' || event.key === 'R') {
      if (this.gameOver()) {
        this.resetGame();
      }
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    this.keys[event.key] = false;
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.gameStarted() && !this.gameOver()) {
      const relativeX = event.clientX;
      this.paddle.x = relativeX - this.paddle.width / 2;

      // Keep paddle in bounds
      if (this.paddle.x < 0) {
        this.paddle.x = 0;
      } else if (this.paddle.x + this.paddle.width > this.canvas.width) {
        this.paddle.x = this.canvas.width - this.paddle.width;
      }
    }
  }

  private initGame(): void {
    this.paddle.x = this.canvas.width / 2 - this.paddle.width / 2;
    this.paddle.y = this.canvas.height - 20 - this.paddle.height;
    this.createBricks();
  }

  private resetGame(): void {
    this.gameStarted.set(false);
    this.gameOver.set(false);
    this.score.set(0);
    this.lives.set(5);
    this.level.set(1);
    this.baseSpeed = 4;
    this.balls = [];
    this.createBricks();
  }

  private createBricks(): void {
    this.bricks = [];
    const brickWidth = (this.canvas.width - this.BRICK_LEFT_OFFSET * 2 - this.BRICK_PADDING * (this.BRICK_COLS - 1)) / this.BRICK_COLS;

    for (let row = 0; row < this.BRICK_ROWS; row++) {
      for (let col = 0; col < this.BRICK_COLS; col++) {
        this.bricks.push({
          x: this.BRICK_LEFT_OFFSET + col * (brickWidth + this.BRICK_PADDING),
          y: this.BRICK_TOP_OFFSET + row * (this.BRICK_HEIGHT + this.BRICK_PADDING),
          width: brickWidth,
          height: this.BRICK_HEIGHT,
          active: true,
          color: this.BRICK_COLORS[row],
          points: (8 - row) * 10
        });
      }
    }
  }

  private spawnBall(): void {
    this.balls.push({
      x: this.canvas.width / 2,
      y: this.canvas.height - 40,
      dx: this.baseSpeed * (Math.random() > 0.5 ? 1 : -1),
      dy: -this.baseSpeed,
      radius: this.BALL_RADIUS
    });
  }

  private gameLoop = (): void => {
    this.update();
    this.draw();
    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  private update(): void {
    if (!this.gameStarted() || this.gameOver()) {
      return;
    }

    // Update paddle position based on keyboard
    if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
      this.paddle.dx = -this.paddle.speed;
    } else if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
      this.paddle.dx = this.paddle.speed;
    } else {
      this.paddle.dx = 0;
    }

    this.paddle.x += this.paddle.dx;

    // Keep paddle in bounds
    if (this.paddle.x < 0) {
      this.paddle.x = 0;
    } else if (this.paddle.x + this.paddle.width > this.canvas.width) {
      this.paddle.x = this.canvas.width - this.paddle.width;
    }

    // Update balls
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const ball = this.balls[i];

      ball.x += ball.dx;
      ball.y += ball.dy;

      // Wall collision (left and right)
      if (ball.x - ball.radius < 0 || ball.x + ball.radius > this.canvas.width) {
        ball.dx = -ball.dx;
        this.playSound('wall');
      }

      // Top wall collision
      if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
        this.playSound('wall');
      }

      // Paddle collision
      if (
        ball.y + ball.radius > this.paddle.y &&
        ball.y - ball.radius < this.paddle.y + this.paddle.height &&
        ball.x > this.paddle.x &&
        ball.x < this.paddle.x + this.paddle.width
      ) {
        ball.dy = -Math.abs(ball.dy);

        // Add spin based on hit position
        const hitPos = (ball.x - this.paddle.x) / this.paddle.width;
        ball.dx = (hitPos - 0.5) * this.baseSpeed * 2;

        this.playSound('paddle');
      }

      // Brick collision
      for (const brick of this.bricks) {
        if (brick.active && this.checkBrickCollision(ball, brick)) {
          brick.active = false;
          ball.dy = -ball.dy;
          this.score.update(s => s + brick.points);
          this.playSound('brick', brick.points);
          break;
        }
      }

      // Ball falls off bottom
      if (ball.y - ball.radius > this.canvas.height) {
        this.balls.splice(i, 1);

        if (this.balls.length === 0) {
          this.lives.update(l => l - 1);

          if (this.lives() > 0) {
            this.playSound('loseLife');
            this.spawnBall();
          } else {
            this.gameOver.set(true);
            this.playSound('gameOver');
          }
        }
      }
    }

    // Check for level complete
    if (this.bricks.every(brick => !brick.active)) {
      this.level.update(l => l + 1);
      this.baseSpeed += 0.5;
      this.createBricks();
      this.balls = [];
      this.spawnBall();
      this.playSound('levelUp');
    }
  }

  private checkBrickCollision(ball: Ball, brick: Brick): boolean {
    return (
      ball.x + ball.radius > brick.x &&
      ball.x - ball.radius < brick.x + brick.width &&
      ball.y + ball.radius > brick.y &&
      ball.y - ball.radius < brick.y + brick.height
    );
  }

  private draw(): void {
    // Clear canvas
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw bricks
    for (const brick of this.bricks) {
      if (brick.active) {
        this.ctx.fillStyle = brick.color;
        this.ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        this.ctx.strokeStyle = '#FFF';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
      }
    }

    // Draw paddle
    this.ctx.fillStyle = '#FFF';
    this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);

    // Draw balls
    for (const ball of this.balls) {
      this.ctx.fillStyle = '#FFF';
      this.ctx.beginPath();
      this.ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Draw UI
    this.ctx.fillStyle = '#FFF';
    this.ctx.font = 'bold 24px "Courier New"';

    // Score (top-left)
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`SCORE: ${this.score()}`, 20, 30);

    // Lives (top-right)
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`LIVES: ${this.lives()}`, this.canvas.width - 20, 30);

    // Level (top-center)
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`LEVEL: ${this.level()}`, this.canvas.width / 2, 30);

    // Instructions or game over message
    if (!this.gameStarted() && !this.gameOver()) {
      this.ctx.font = 'bold 36px "Courier New"';
      this.ctx.fillText('SUPER BUSTOUT', this.canvas.width / 2, this.canvas.height / 2 - 50);
      this.ctx.font = 'bold 24px "Courier New"';
      this.ctx.fillText('Press SPACE to start', this.canvas.width / 2, this.canvas.height / 2 + 20);
    }

    if (this.gameOver()) {
      this.ctx.font = 'bold 48px "Courier New"';
      this.ctx.fillStyle = '#D85050';
      this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 50);
      this.ctx.fillStyle = '#FFF';
      this.ctx.font = 'bold 24px "Courier New"';
      this.ctx.fillText(`Final Score: ${this.score()}`, this.canvas.width / 2, this.canvas.height / 2 + 20);
      this.ctx.fillText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 60);
    }
  }

  private playSound(type: 'paddle' | 'brick' | 'wall' | 'loseLife' | 'gameOver' | 'levelUp', points: number = 0): void {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    const now = this.audioContext.currentTime;

    switch (type) {
      case 'paddle':
        oscillator.frequency.value = 220;
        oscillator.type = 'square';
        gainNode.gain.value = 0.3;
        oscillator.start(now);
        oscillator.stop(now + 0.1);
        break;

      case 'brick':
        oscillator.frequency.value = 300 + points * 2;
        oscillator.type = 'square';
        gainNode.gain.value = 0.2;
        oscillator.start(now);
        oscillator.stop(now + 0.15);
        break;

      case 'wall':
        oscillator.frequency.value = 150;
        oscillator.type = 'square';
        gainNode.gain.value = 0.15;
        oscillator.start(now);
        oscillator.stop(now + 0.08);
        break;

      case 'loseLife':
        oscillator.frequency.value = 200;
        oscillator.type = 'sawtooth';
        gainNode.gain.value = 0.3;
        oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.5);
        oscillator.start(now);
        oscillator.stop(now + 0.5);
        break;

      case 'gameOver':
        [300, 250, 200, 150].forEach((freq, i) => {
          const osc = this.audioContext.createOscillator();
          const gain = this.audioContext.createGain();
          osc.connect(gain);
          gain.connect(this.audioContext.destination);
          osc.frequency.value = freq;
          osc.type = 'square';
          gain.gain.value = 0.2;
          const startTime = now + i * 0.15;
          osc.start(startTime);
          osc.stop(startTime + 0.15);
        });
        break;

      case 'levelUp':
        [300, 400, 500, 600].forEach((freq, i) => {
          const osc = this.audioContext.createOscillator();
          const gain = this.audioContext.createGain();
          osc.connect(gain);
          gain.connect(this.audioContext.destination);
          osc.frequency.value = freq;
          osc.type = 'square';
          gain.gain.value = 0.2;
          const startTime = now + i * 0.1;
          osc.start(startTime);
          osc.stop(startTime + 0.1);
        });
        break;
    }
  }
}
