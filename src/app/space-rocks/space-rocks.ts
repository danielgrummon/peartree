import { Component, OnInit, OnDestroy, ViewChild, ElementRef, EventEmitter, Output, signal } from '@angular/core';

interface Vector {
  x: number;
  y: number;
}

interface Ship {
  pos: Vector;
  vel: Vector;
  angle: number;
  thrust: boolean;
  radius: number;
}

interface Asteroid {
  pos: Vector;
  vel: Vector;
  angle: number;
  rotationSpeed: number;
  radius: number;
  size: 'large' | 'medium' | 'small';
  points: Vector[];
}

interface Bullet {
  pos: Vector;
  vel: Vector;
  life: number;
}

interface Particle {
  pos: Vector;
  vel: Vector;
  life: number;
  maxLife: number;
}

@Component({
  selector: 'app-space-rocks',
  standalone: true,
  imports: [],
  templateUrl: './space-rocks.html',
  styleUrls: ['./space-rocks.css']
})
export class SpaceRocks implements OnInit, OnDestroy {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() exitGame = new EventEmitter<void>();

  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private animationId: number = 0;
  private audioContext!: AudioContext;
  private thrustSoundPlaying = false;

  // Game constants
  private readonly SHIP_SIZE = 15;
  private readonly SHIP_THRUST = 0.15;
  private readonly SHIP_TURN_SPEED = 0.08;
  private readonly FRICTION = 0.98;
  private readonly BULLET_SPEED = 7;
  private readonly BULLET_LIFE = 60;
  private readonly SHOT_DELAY = 250;
  private readonly FPS = 60;

  // Game state
  score = signal(0);
  lives = signal(3);
  level = signal(1);
  gameOverState = signal(false);

  private ship!: Ship;
  private asteroids: Asteroid[] = [];
  private bullets: Bullet[] = [];
  private particles: Particle[] = [];
  private gameOver = false;
  private paused = false;
  private lastShot = 0;
  private keys: { [key: string]: boolean } = {};

  ngOnInit(): void {
    this.canvas = this.canvasRef.nativeElement;
    this.ctx = this.canvas.getContext('2d')!;
    this.resizeCanvas();

    // Initialize Web Audio API
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

    this.initGame();
    this.setupEventListeners();
    this.gameLoop();
  }

  ngOnDestroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    if (this.audioContext) {
      this.audioContext.close();
    }
  }

  private resizeCanvas = (): void => {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  };

  private handleResize = (): void => {
    this.resizeCanvas();
  };

  private setupEventListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.keys[e.key.toLowerCase()] = true;

    if (e.key === ' ') {
      e.preventDefault();
      this.shoot();
    }
    if (e.key === 'r' && this.gameOver) {
      this.initGame();
    }
    if (e.key === 'p') {
      this.paused = !this.paused;
    }
    if (e.key === 'Escape') {
      this.onExitGame();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys[e.key.toLowerCase()] = false;
  };

  private initGame(): void {
    this.ship = {
      pos: { x: this.canvas.width / 2, y: this.canvas.height / 2 },
      vel: { x: 0, y: 0 },
      angle: -Math.PI / 2,
      thrust: false,
      radius: this.SHIP_SIZE
    };

    this.asteroids = [];
    this.bullets = [];
    this.particles = [];
    this.score.set(0);
    this.lives.set(3);
    this.level.set(1);
    this.gameOver = false;
    this.gameOverState.set(false);
    this.paused = false;

    this.createAsteroids(4);
  }

  private createAsteroids(count: number): void {
    for (let i = 0; i < count; i++) {
      this.createAsteroid('large');
    }
  }

  private createAsteroid(size: 'large' | 'medium' | 'small', pos?: Vector): void {
    const radiusMap = { large: 40, medium: 25, small: 15 };
    const speedMap = { large: 1, medium: 1.5, small: 2 };

    const radius = radiusMap[size];
    const speed = speedMap[size];

    let asteroidPos: Vector;
    if (pos) {
      asteroidPos = { ...pos };
    } else {
      // Spawn away from ship
      do {
        asteroidPos = {
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height
        };
      } while (this.distance(asteroidPos, this.ship.pos) < 150);
    }

    const angle = Math.random() * Math.PI * 2;
    const velocity = (0.5 + Math.random() * 0.5) * speed;

    // Generate random polygon points
    const points: Vector[] = [];
    for (let i = 0; i < 8; i++) {
      const pointAngle = (i / 8) * Math.PI * 2;
      const variation = 0.7 + Math.random() * 0.3;
      points.push({
        x: Math.cos(pointAngle) * radius * variation,
        y: Math.sin(pointAngle) * radius * variation
      });
    }

    this.asteroids.push({
      pos: asteroidPos,
      vel: {
        x: Math.cos(angle) * velocity,
        y: Math.sin(angle) * velocity
      },
      angle: 0,
      rotationSpeed: (Math.random() - 0.5) * 0.1,
      radius,
      size,
      points
    });
  }

  private shoot(): void {
    const now = Date.now();
    if (now - this.lastShot < this.SHOT_DELAY) {
      return;
    }
    this.lastShot = now;

    const bulletPos = {
      x: this.ship.pos.x + Math.cos(this.ship.angle) * this.ship.radius,
      y: this.ship.pos.y + Math.sin(this.ship.angle) * this.ship.radius
    };

    this.bullets.push({
      pos: bulletPos,
      vel: {
        x: this.ship.vel.x + Math.cos(this.ship.angle) * this.BULLET_SPEED,
        y: this.ship.vel.y + Math.sin(this.ship.angle) * this.BULLET_SPEED
      },
      life: this.BULLET_LIFE
    });

    this.playShootSound();
  }

  private playShootSound(): void {
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = 'sine';
    const currentTime = this.audioContext.currentTime;
    oscillator.frequency.setValueAtTime(800, currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, currentTime + 0.1);
    gainNode.gain.setValueAtTime(0.3, currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.1);

    oscillator.start(currentTime);
    oscillator.stop(currentTime + 0.1);
  }

  private playExplosionSound(): void {
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = 'sawtooth';
    const currentTime = this.audioContext.currentTime;
    oscillator.frequency.setValueAtTime(200, currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(50, currentTime + 0.3);
    gainNode.gain.setValueAtTime(0.5, currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.3);

    oscillator.start(currentTime);
    oscillator.stop(currentTime + 0.3);
  }

  private playThrustSound(): void {
    if (this.thrustSoundPlaying) return;
    this.thrustSoundPlaying = true;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = 'sawtooth';
    const currentTime = this.audioContext.currentTime;
    oscillator.frequency.setValueAtTime(100, currentTime);
    gainNode.gain.setValueAtTime(0.1, currentTime);

    oscillator.start(currentTime);
    oscillator.stop(currentTime + 0.1);

    setTimeout(() => {
      this.thrustSoundPlaying = false;
    }, 100);
  }

  private createExplosion(pos: Vector, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = 2 + Math.random() * 2;

      this.particles.push({
        pos: { ...pos },
        vel: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed
        },
        life: 30,
        maxLife: 30
      });
    }
  }

  private update(): void {
    // Update ship
    if (this.keys['arrowleft'] || this.keys['a']) {
      this.ship.angle -= this.SHIP_TURN_SPEED;
    }
    if (this.keys['arrowright'] || this.keys['d']) {
      this.ship.angle += this.SHIP_TURN_SPEED;
    }
    if (this.keys['arrowup'] || this.keys['w']) {
      this.ship.thrust = true;
      this.ship.vel.x += Math.cos(this.ship.angle) * this.SHIP_THRUST;
      this.ship.vel.y += Math.sin(this.ship.angle) * this.SHIP_THRUST;
      this.playThrustSound();
    } else {
      this.ship.thrust = false;
    }

    // Apply friction
    this.ship.vel.x *= this.FRICTION;
    this.ship.vel.y *= this.FRICTION;

    // Update ship position
    this.ship.pos.x += this.ship.vel.x;
    this.ship.pos.y += this.ship.vel.y;

    // Wrap ship
    this.wrapPosition(this.ship.pos);

    // Update asteroids
    for (const asteroid of this.asteroids) {
      asteroid.pos.x += asteroid.vel.x;
      asteroid.pos.y += asteroid.vel.y;
      asteroid.angle += asteroid.rotationSpeed;
      this.wrapPosition(asteroid.pos);
    }

    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      bullet.pos.x += bullet.vel.x;
      bullet.pos.y += bullet.vel.y;
      bullet.life--;
      this.wrapPosition(bullet.pos);

      if (bullet.life <= 0) {
        this.bullets.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.pos.x += particle.vel.x;
      particle.pos.y += particle.vel.y;
      particle.vel.x *= 0.98;
      particle.vel.y *= 0.98;
      particle.life--;

      if (particle.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Check collisions
    this.checkCollisions();

    // Check level completion
    if (this.asteroids.length === 0 && !this.gameOver) {
      this.level.update(l => l + 1);
      this.createAsteroids(4 + this.level());
    }
  }

  private checkCollisions(): void {
    // Bullet-asteroid collisions
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];

      for (let j = this.asteroids.length - 1; j >= 0; j--) {
        const asteroid = this.asteroids[j];

        if (this.distance(bullet.pos, asteroid.pos) < asteroid.radius + 2) {
          // Destroy bullet
          this.bullets.splice(i, 1);

          // Score
          const scoreMap = { large: 20, medium: 50, small: 100 };
          this.score.update(s => s + scoreMap[asteroid.size]);

          // Create explosion
          this.createExplosion(asteroid.pos, 8);
          this.playExplosionSound();

          // Split or destroy asteroid
          const pos = asteroid.pos;
          const size = asteroid.size;
          this.asteroids.splice(j, 1);

          if (size === 'large') {
            this.createAsteroid('medium', pos);
            this.createAsteroid('medium', pos);
          } else if (size === 'medium') {
            this.createAsteroid('small', pos);
            this.createAsteroid('small', pos);
          }

          break;
        }
      }
    }

    // Ship-asteroid collisions
    if (!this.gameOver) {
      for (const asteroid of this.asteroids) {
        if (this.distance(this.ship.pos, asteroid.pos) < this.ship.radius + asteroid.radius) {
          this.lives.update(l => l - 1);
          this.createExplosion(this.ship.pos, 20);
          this.playExplosionSound();

          if (this.lives() <= 0) {
            this.gameOver = true;
            this.gameOverState.set(true);
          } else {
            // Respawn ship
            this.ship.pos = { x: this.canvas.width / 2, y: this.canvas.height / 2 };
            this.ship.vel = { x: 0, y: 0 };
            this.ship.angle = -Math.PI / 2;
          }
          break;
        }
      }
    }
  }

  private wrapPosition(pos: Vector): void {
    if (pos.x < 0) pos.x = this.canvas.width;
    if (pos.x > this.canvas.width) pos.x = 0;
    if (pos.y < 0) pos.y = this.canvas.height;
    if (pos.y > this.canvas.height) pos.y = 0;
  }

  private distance(a: Vector, b: Vector): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  private draw(): void {
    // Clear canvas with transparent background
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw particles with UV glow
    for (const particle of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = particle.life / particle.maxLife;
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = '#FF6600'; // UV Orange
      this.ctx.fillStyle = '#FF6600';
      this.ctx.fillRect(particle.pos.x, particle.pos.y, 2, 2);
      this.ctx.restore();
    }

    // Draw asteroids with UV glow
    for (const asteroid of this.asteroids) {
      this.ctx.save();
      this.ctx.translate(asteroid.pos.x, asteroid.pos.y);
      this.ctx.rotate(asteroid.angle);

      this.ctx.beginPath();
      for (let i = 0; i < asteroid.points.length; i++) {
        const point = asteroid.points[i];
        if (i === 0) {
          this.ctx.moveTo(point.x, point.y);
        } else {
          this.ctx.lineTo(point.x, point.y);
        }
      }
      this.ctx.closePath();

      // UV Purple asteroids with glow
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#9D00FF';
      this.ctx.fillStyle = '#9D00FF';
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
      this.ctx.strokeStyle = '#BF00FF';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.ctx.restore();
    }

    // Draw bullets with UV glow
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = '#00FF41'; // UV Green
    this.ctx.fillStyle = '#00FF41';
    for (const bullet of this.bullets) {
      this.ctx.fillRect(bullet.pos.x - 1, bullet.pos.y - 1, 3, 3);
    }
    this.ctx.shadowBlur = 0;

    // Draw ship
    if (!this.gameOver) {
      this.ctx.save();
      this.ctx.translate(this.ship.pos.x, this.ship.pos.y);
      this.ctx.rotate(this.ship.angle);

      // Draw thrust flame with UV colors
      if (this.ship.thrust) {
        const gradient = this.ctx.createLinearGradient(-this.SHIP_SIZE, 0, -this.SHIP_SIZE * 1.8, 0);
        gradient.addColorStop(0, '#FF6600'); // UV Orange
        gradient.addColorStop(1, '#FFD700'); // UV Gold

        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = '#FF6600';
        this.ctx.beginPath();
        this.ctx.moveTo(-this.SHIP_SIZE / 2, 0);
        this.ctx.lineTo(-this.SHIP_SIZE * 1.5, -this.SHIP_SIZE / 3);
        this.ctx.lineTo(-this.SHIP_SIZE * 1.8, 0);
        this.ctx.lineTo(-this.SHIP_SIZE * 1.5, this.SHIP_SIZE / 3);
        this.ctx.closePath();
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
      }

      // Draw ship body with UV Lime glow
      this.ctx.shadowBlur = 20;
      this.ctx.shadowColor = '#7FFF00';
      this.ctx.beginPath();
      this.ctx.moveTo(this.SHIP_SIZE, 0);
      this.ctx.lineTo(-this.SHIP_SIZE, -this.SHIP_SIZE / 2);
      this.ctx.lineTo(-this.SHIP_SIZE, this.SHIP_SIZE / 2);
      this.ctx.closePath();
      this.ctx.fillStyle = '#7FFF00'; // UV Lime
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
      this.ctx.strokeStyle = '#00FF41'; // UV Green
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.ctx.restore();
    }

    // Draw UI with UV colors
    this.ctx.font = '20px "Courier New", monospace';

    // Score - UV Violet
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#BF00FF';
    this.ctx.fillStyle = '#BF00FF';
    this.ctx.fillText(`SCORE: ${this.score()}`, 20, 30);

    // Lives - UV Pink
    this.ctx.shadowColor = '#FF00AA';
    this.ctx.fillStyle = '#FF00AA';
    this.ctx.fillText(`LIVES: ${this.lives()}`, 20, 60);

    // Level - UV Green
    this.ctx.shadowColor = '#00FF41';
    this.ctx.fillStyle = '#00FF41';
    this.ctx.fillText(`LEVEL: ${this.level()}`, 20, 90);
    this.ctx.shadowBlur = 0;

    // Draw game over
    if (this.gameOver) {
      this.ctx.font = '48px "Courier New", monospace';
      this.ctx.textAlign = 'center';

      // UV Red with intense glow
      this.ctx.shadowBlur = 30;
      this.ctx.shadowColor = '#FF0055';
      this.ctx.fillStyle = '#FF0055';
      this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2);

      this.ctx.font = '24px "Courier New", monospace';
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#FFD700';
      this.ctx.fillStyle = '#FFD700';
      this.ctx.fillText('Press R to Restart', this.canvas.width / 2, this.canvas.height / 2 + 50);
      this.ctx.shadowBlur = 0;
      this.ctx.textAlign = 'left';
    }

    // Draw paused
    if (this.paused) {
      this.ctx.font = '48px "Courier New", monospace';
      this.ctx.textAlign = 'center';

      // UV Blue with glow
      this.ctx.shadowBlur = 25;
      this.ctx.shadowColor = '#00F0FF';
      this.ctx.fillStyle = '#00F0FF';
      this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);

      this.ctx.font = '24px "Courier New", monospace';
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#7FFF00';
      this.ctx.fillStyle = '#7FFF00';
      this.ctx.fillText('Press P to Resume', this.canvas.width / 2, this.canvas.height / 2 + 50);
      this.ctx.shadowBlur = 0;
      this.ctx.textAlign = 'left';
    }
  }

  private gameLoop = (): void => {
    if (!this.paused && !this.gameOver) {
      this.update();
    }
    this.draw();
    this.animationId = requestAnimationFrame(this.gameLoop);
  };

  onExitGame(): void {
    this.exitGame.emit();
  }
}
