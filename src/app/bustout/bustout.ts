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

  // UV Blacklight Color palette - Oogie Boogie's lair
  private readonly BRICK_COLORS = [
    '#FF0055',    // UV Red
    '#FF00AA',    // UV Pink
    '#9D00FF',    // UV Purple
    '#BF00FF',    // UV Violet
    '#0080FF',    // Electric Blue
    '#00F0FF',    // UV Blue
    '#00FF41',    // UV Green
    '#7FFF00'     // UV Lime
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
    // Clear canvas with transparent background
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw bricks with UV glow
    for (const brick of this.bricks) {
      if (brick.active) {
        // UV glow effect
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = brick.color;
        this.ctx.fillStyle = brick.color;
        this.ctx.fillRect(brick.x, brick.y, brick.width, brick.height);

        // Inner glow/highlight
        this.ctx.shadowBlur = 0;
        this.ctx.strokeStyle = brick.color;
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(brick.x + 1, brick.y + 1, brick.width - 2, brick.height - 2);
      }
    }

    // Draw paddle with UV glow
    this.ctx.shadowBlur = 20;
    this.ctx.shadowColor = '#7FFF00'; // UV Lime
    this.ctx.fillStyle = '#7FFF00';
    this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
    this.ctx.shadowBlur = 0;

    // Draw balls with UV glow
    for (const ball of this.balls) {
      this.ctx.shadowBlur = 20;
      this.ctx.shadowColor = '#00F0FF'; // UV Blue
      this.ctx.fillStyle = '#00F0FF';
      this.ctx.beginPath();
      this.ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }

    // Draw UI with UV colors
    this.ctx.font = 'bold 24px "Courier New"';

    // Score (top-left) - UV Purple
    this.ctx.textAlign = 'left';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#BF00FF';
    this.ctx.fillStyle = '#BF00FF';
    this.ctx.fillText(`SCORE: ${this.score()}`, 20, 30);

    // Lives (top-right) - UV Pink
    this.ctx.textAlign = 'right';
    this.ctx.shadowColor = '#FF00AA';
    this.ctx.fillStyle = '#FF00AA';
    this.ctx.fillText(`LIVES: ${this.lives()}`, this.canvas.width - 20, 30);

    // Level (top-center) - UV Green
    this.ctx.textAlign = 'center';
    this.ctx.shadowColor = '#00FF41';
    this.ctx.fillStyle = '#00FF41';
    this.ctx.fillText(`LEVEL: ${this.level()}`, this.canvas.width / 2, 30);
    this.ctx.shadowBlur = 0;

    // Instructions or game over message
    if (!this.gameStarted() && !this.gameOver()) {
      this.ctx.font = 'bold 36px "Courier New"';
      this.ctx.shadowBlur = 20;
      this.ctx.shadowColor = '#9D00FF';
      this.ctx.fillStyle = '#9D00FF';
      this.ctx.fillText('SUPER BUSTOUT', this.canvas.width / 2, this.canvas.height / 2 - 50);

      this.ctx.font = 'bold 24px "Courier New"';
      this.ctx.shadowColor = '#00F0FF';
      this.ctx.fillStyle = '#00F0FF';
      this.ctx.fillText('Press SPACE to start', this.canvas.width / 2, this.canvas.height / 2 + 20);
      this.ctx.shadowBlur = 0;
    }

    if (this.gameOver()) {
      this.ctx.font = 'bold 48px "Courier New"';
      this.ctx.shadowBlur = 25;
      this.ctx.shadowColor = '#FF0055';
      this.ctx.fillStyle = '#FF0055';
      this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 50);

      this.ctx.font = 'bold 24px "Courier New"';
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#FFD700';
      this.ctx.fillStyle = '#FFD700';
      this.ctx.fillText(`Final Score: ${this.score()}`, this.canvas.width / 2, this.canvas.height / 2 + 20);

      this.ctx.shadowColor = '#7FFF00';
      this.ctx.fillStyle = '#7FFF00';
      this.ctx.fillText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 60);
      this.ctx.shadowBlur = 0;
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
