import { Component, OnInit, OnDestroy, HostListener, signal, ElementRef, viewChild } from '@angular/core';

interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Invader extends GameObject {
  type: 'squid' | 'crab' | 'octopus';
  points: number;
  frame: number;
  alive: boolean;
}

interface Bullet extends GameObject {
  active: boolean;
}

interface BarrierSegment extends GameObject {
  health: number;
}

interface Barrier {
  segments: BarrierSegment[];
}

interface MotherShip extends GameObject {
  active: boolean;
  direction: number;
  points: number;
}

@Component({
  selector: 'app-alien-invaders',
  imports: [],
  templateUrl: './alien-invaders.html',
  styleUrl: './alien-invaders.css'
})
export class AlienInvaders implements OnInit, OnDestroy {
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('gameCanvas');
  private ctx!: CanvasRenderingContext2D;
  private animationFrameId: number = 0;
  private audioContext!: AudioContext;

  // Game state signals
  protected score = signal(0);
  protected lives = signal(3);
  protected level = signal(1);
  protected gameOver = signal(false);
  protected paused = signal(false);

  // Game constants
  private readonly BASE_WIDTH = 800;
  private readonly BASE_HEIGHT = 600;
  private scale = 1;

  // Player
  private player = {
    x: 400,
    y: 550,
    width: 52,
    height: 32,
    speed: 3
  };

  // Invaders
  private invaders: Invader[] = [];
  private invaderDirection = 1;
  private invaderSpeed = 12;
  private invaderAnimationSpeed = 1000;
  private lastInvaderMove = 0;
  private lastInvaderFrame = 0;
  private invaderFrame = 0;
  private invaderSound = 0;
  private leftBoundary = 160;
  private rightBoundary = 640;

  // Bullets
  private playerBullet: Bullet = { x: 0, y: 0, width: 2, height: 8, active: false };
  private invaderBullets: Bullet[] = [];
  private lastInvaderShot = 0;

  // Barriers
  private barriers: Barrier[] = [];

  // Mother ship
  private motherShip: MotherShip = {
    x: 0,
    y: 50,
    width: 48,
    height: 24,
    active: false,
    direction: 1,
    points: 0
  };
  private lastMotherShipSpawn = 0;
  private motherShipSound: OscillatorNode | null = null;

  // Input
  private keys: { [key: string]: boolean } = {};

  // Timing
  private lastTime = 0;

  ngOnInit() {
    const canvasEl = this.canvas().nativeElement;
    this.ctx = canvasEl.getContext('2d')!;
    this.audioContext = new AudioContext();

    this.resizeCanvas();
    this.initGame();
    this.gameLoop(0);
  }

  ngOnDestroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.resizeCanvas();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    this.keys[event.key] = true;

    if (event.key === ' ') {
      event.preventDefault();
      this.shoot();
    } else if (event.key === 'p' || event.key === 'P') {
      this.togglePause();
    } else if ((event.key === 'r' || event.key === 'R') && this.gameOver()) {
      this.restartGame();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    this.keys[event.key] = false;
  }

  private resizeCanvas() {
    const canvasEl = this.canvas().nativeElement;
    const container = canvasEl.parentElement!;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    const scaleX = containerWidth / this.BASE_WIDTH;
    const scaleY = containerHeight / this.BASE_HEIGHT;
    this.scale = Math.min(scaleX, scaleY);

    canvasEl.width = this.BASE_WIDTH * this.scale;
    canvasEl.height = this.BASE_HEIGHT * this.scale;
  }

  private initGame() {
    this.score.set(0);
    this.lives.set(3);
    this.level.set(1);
    this.gameOver.set(false);
    this.paused.set(false);

    this.player.x = this.BASE_WIDTH / 2 - this.player.width / 2;
    this.createInvaders();
    this.createBarriers();
    this.invaderSpeed = 12;
    this.invaderAnimationSpeed = 1000;
  }

  private createInvaders() {
    this.invaders = [];
    const startX = 100;
    const startY = 100;
    const spacingX = 48;
    const spacingY = 40;

    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 11; col++) {
        let type: 'squid' | 'crab' | 'octopus';
        let points: number;

        if (row === 0) {
          type = 'squid';
          points = 40;
        } else if (row === 1 || row === 2) {
          type = 'crab';
          points = 20;
        } else {
          type = 'octopus';
          points = 10;
        }

        this.invaders.push({
          x: startX + col * spacingX,
          y: startY + row * spacingY,
          width: 36,
          height: 24,
          type,
          points,
          frame: 0,
          alive: true
        });
      }
    }
  }

  private createBarriers() {
    this.barriers = [];
    const barrierCount = 4;
    const barrierWidth = 60;
    const barrierY = 450;
    const spacing = (this.BASE_WIDTH - barrierWidth * barrierCount) / (barrierCount + 1);

    for (let i = 0; i < barrierCount; i++) {
      const barrierX = spacing + i * (barrierWidth + spacing);
      const segments: BarrierSegment[] = [];

      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) {
          segments.push({
            x: barrierX + col * 10,
            y: barrierY + row * 10,
            width: 10,
            height: 10,
            health: 3
          });
        }
      }

      this.barriers.push({ segments });
    }

    // Update boundaries based on barrier positions
    this.leftBoundary = spacing;
    this.rightBoundary = this.BASE_WIDTH - spacing;
  }

  private gameLoop(currentTime: number) {
    this.animationFrameId = requestAnimationFrame((time) => this.gameLoop(time));

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    if (!this.paused() && !this.gameOver()) {
      this.update(currentTime, deltaTime);
    }

    this.render();
  }

  private update(currentTime: number, deltaTime: number) {
    // Move player
    if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
      this.player.x = Math.max(0, this.player.x - this.player.speed);
    }
    if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
      this.player.x = Math.min(this.BASE_WIDTH - this.player.width, this.player.x + this.player.speed);
    }

    // Update invaders
    if (currentTime - this.lastInvaderMove > this.invaderAnimationSpeed) {
      this.moveInvaders();
      this.lastInvaderMove = currentTime;
    }

    // Update invader animation frame
    if (currentTime - this.lastInvaderFrame > 500) {
      this.invaderFrame = 1 - this.invaderFrame;
      this.lastInvaderFrame = currentTime;
    }

    // Update player bullet
    if (this.playerBullet.active) {
      this.playerBullet.y -= 6;
      if (this.playerBullet.y < 0) {
        this.playerBullet.active = false;
      }
    }

    // Update invader bullets
    for (let bullet of this.invaderBullets) {
      if (bullet.active) {
        bullet.y += 3;
        if (bullet.y > this.BASE_HEIGHT) {
          bullet.active = false;
        }
      }
    }

    // Invader shooting
    if (currentTime - this.lastInvaderShot > 1000) {
      this.invaderShoot();
      this.lastInvaderShot = currentTime;
    }

    // Mother ship
    if (!this.motherShip.active && currentTime - this.lastMotherShipSpawn > 15000) {
      this.spawnMotherShip();
      this.lastMotherShipSpawn = currentTime;
    }

    if (this.motherShip.active) {
      this.motherShip.x += this.motherShip.direction * 2;
      if (this.motherShip.x < -this.motherShip.width || this.motherShip.x > this.BASE_WIDTH) {
        this.motherShip.active = false;
        this.stopMotherShipSound();
      }
    }

    // Collision detection
    this.checkCollisions();

    // Check win/lose conditions
    const aliveInvaders = this.invaders.filter(inv => inv.alive);
    if (aliveInvaders.length === 0) {
      this.nextLevel();
    }

    const lowestInvader = Math.max(...aliveInvaders.map(inv => inv.y + inv.height));
    if (lowestInvader >= this.player.y) {
      this.lives.set(0);
      this.gameOver.set(true);
    }
  }

  private moveInvaders() {
    const aliveInvaders = this.invaders.filter(inv => inv.alive);
    if (aliveInvaders.length === 0) return;

    const leftmost = Math.min(...aliveInvaders.map(inv => inv.x));
    const rightmost = Math.max(...aliveInvaders.map(inv => inv.x + inv.width));

    let shouldMoveDown = false;

    if (this.invaderDirection > 0 && rightmost >= this.rightBoundary) {
      this.invaderDirection = -1;
      shouldMoveDown = true;
    } else if (this.invaderDirection < 0 && leftmost <= this.leftBoundary) {
      this.invaderDirection = 1;
      shouldMoveDown = true;
    }

    for (let invader of this.invaders) {
      if (invader.alive) {
        if (shouldMoveDown) {
          invader.y += 16;
        } else {
          invader.x += this.invaderDirection * this.invaderSpeed;
        }
      }
    }

    // Play movement sound
    this.playInvaderMoveSound();
  }

  private invaderShoot() {
    const aliveInvaders = this.invaders.filter(inv => inv.alive);
    if (aliveInvaders.length === 0) return;

    // Get random column
    const columns = new Set(aliveInvaders.map(inv => Math.floor(inv.x / 48)));
    const columnArray = Array.from(columns);
    const randomColumn = columnArray[Math.floor(Math.random() * columnArray.length)];

    // Get bottom-most invader in that column
    const columnInvaders = aliveInvaders.filter(inv => Math.floor(inv.x / 48) === randomColumn);
    const shooter = columnInvaders.reduce((prev, curr) => curr.y > prev.y ? curr : prev);

    this.invaderBullets.push({
      x: shooter.x + shooter.width / 2,
      y: shooter.y + shooter.height,
      width: 2,
      height: 8,
      active: true
    });
  }

  private spawnMotherShip() {
    const points = [50, 100, 150, 300][Math.floor(Math.random() * 4)];
    this.motherShip.points = points;
    this.motherShip.direction = Math.random() > 0.5 ? 1 : -1;
    this.motherShip.x = this.motherShip.direction > 0 ? -this.motherShip.width : this.BASE_WIDTH;
    this.motherShip.active = true;
    this.playMotherShipSound();
  }

  private checkCollisions() {
    // Player bullet vs invaders
    if (this.playerBullet.active) {
      for (let invader of this.invaders) {
        if (invader.alive && this.checkCollision(this.playerBullet, invader)) {
          invader.alive = false;
          this.playerBullet.active = false;
          this.score.update(s => s + invader.points);
          this.playInvaderKilledSound();

          // Increase speed as invaders are destroyed
          this.invaderSpeed += 0.5;
          this.invaderAnimationSpeed = Math.max(200, this.invaderAnimationSpeed - 10);
          break;
        }
      }
    }

    // Player bullet vs mother ship
    if (this.playerBullet.active && this.motherShip.active) {
      if (this.checkCollision(this.playerBullet, this.motherShip)) {
        this.motherShip.active = false;
        this.playerBullet.active = false;
        this.score.update(s => s + this.motherShip.points);
        this.stopMotherShipSound();
        this.playExplosionSound();
      }
    }

    // Player bullet vs barriers
    if (this.playerBullet.active) {
      for (let barrier of this.barriers) {
        for (let segment of barrier.segments) {
          if (segment.health > 0 && this.checkCollision(this.playerBullet, segment)) {
            segment.health--;
            this.playerBullet.active = false;
            break;
          }
        }
        if (!this.playerBullet.active) break;
      }
    }

    // Invader bullets vs player
    for (let bullet of this.invaderBullets) {
      if (bullet.active && this.checkCollision(bullet, this.player)) {
        bullet.active = false;
        this.lives.update(l => l - 1);
        this.playExplosionSound();
        if (this.lives() <= 0) {
          this.gameOver.set(true);
        }
      }
    }

    // Invader bullets vs barriers
    for (let bullet of this.invaderBullets) {
      if (bullet.active) {
        for (let barrier of this.barriers) {
          for (let segment of barrier.segments) {
            if (segment.health > 0 && this.checkCollision(bullet, segment)) {
              segment.health--;
              bullet.active = false;
              break;
            }
          }
          if (!bullet.active) break;
        }
      }
    }

    // Invaders vs barriers - destroy barrier segments when invaders reach them
    for (let invader of this.invaders) {
      if (invader.alive) {
        for (let barrier of this.barriers) {
          for (let segment of barrier.segments) {
            if (segment.health > 0 && this.checkCollision(invader, segment)) {
              segment.health = 0;
            }
          }
        }
      }
    }
  }

  private checkCollision(obj1: GameObject, obj2: GameObject): boolean {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
  }

  private nextLevel() {
    this.level.update(l => l + 1);
    this.createInvaders();
    this.invaderSpeed += 0.5;
    this.invaderAnimationSpeed = Math.max(200, this.invaderAnimationSpeed - 50);
    this.playerBullet.active = false;
    this.invaderBullets = [];
  }

  private render() {
    this.ctx.save();
    this.ctx.scale(this.scale, this.scale);

    // Clear canvas with transparent background
    this.ctx.clearRect(0, 0, this.BASE_WIDTH, this.BASE_HEIGHT);

    // Draw player
    this.drawPlayer();

    // Draw invaders
    for (let invader of this.invaders) {
      if (invader.alive) {
        this.drawInvader(invader);
      }
    }

    // Draw mother ship
    if (this.motherShip.active) {
      this.drawMotherShip();
    }

    // Draw barriers
    for (let barrier of this.barriers) {
      for (let segment of barrier.segments) {
        if (segment.health > 0) {
          this.drawBarrierSegment(segment);
        }
      }
    }

    // Draw bullets
    if (this.playerBullet.active) {
      // Player bullet - UV Green with glow
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#00FF41';
      this.ctx.fillStyle = '#00FF41';
      this.ctx.fillRect(this.playerBullet.x, this.playerBullet.y, this.playerBullet.width, this.playerBullet.height);
      this.ctx.shadowBlur = 0;
    }

    for (let bullet of this.invaderBullets) {
      if (bullet.active) {
        // Invader bullets - UV Orange with glow
        this.ctx.shadowBlur = 12;
        this.ctx.shadowColor = '#FF6600';
        this.ctx.fillStyle = '#FF6600';
        this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        this.ctx.shadowBlur = 0;
      }
    }

    // Draw game over or paused text
    if (this.gameOver()) {
      this.drawGameOver();
    } else if (this.paused()) {
      this.drawPaused();
    }

    this.ctx.restore();
  }

  private drawPlayer() {
    // UV Lime with glow
    this.ctx.shadowBlur = 20;
    this.ctx.shadowColor = '#7FFF00';
    this.ctx.fillStyle = '#7FFF00';

    // Tank base
    this.ctx.fillRect(this.player.x, this.player.y + 20, 52, 12);

    // Tank turret
    this.ctx.fillRect(this.player.x + 16, this.player.y + 10, 20, 10);

    // Tank barrel
    this.ctx.fillRect(this.player.x + 24, this.player.y, 4, 10);

    this.ctx.shadowBlur = 0;
  }

  private drawInvader(invader: Invader) {
    // UV blacklight colors for different invader types
    let color: string;
    if (invader.type === 'squid') {
      color = '#BF00FF'; // UV Violet
    } else if (invader.type === 'crab') {
      color = '#FF00AA'; // UV Pink
    } else {
      color = '#00F0FF'; // UV Blue
    }

    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = color;
    this.ctx.fillStyle = color;

    // Simple invader sprite
    const frame = this.invaderFrame;
    const x = invader.x;
    const y = invader.y;
    const w = invader.width;
    const h = invader.height;

    // Body
    this.ctx.fillRect(x + 6, y + 6, w - 12, h - 12);

    // Legs (alternating)
    if (frame === 0) {
      this.ctx.fillRect(x, y + h - 6, 8, 6);
      this.ctx.fillRect(x + w - 8, y + h - 6, 8, 6);
    } else {
      this.ctx.fillRect(x + 4, y + h - 6, 8, 6);
      this.ctx.fillRect(x + w - 12, y + h - 6, 8, 6);
    }

    // Eyes
    this.ctx.fillRect(x + 10, y + 8, 4, 4);
    this.ctx.fillRect(x + w - 14, y + 8, 4, 4);

    this.ctx.shadowBlur = 0;
  }

  private drawMotherShip() {
    // UV Red with glow
    this.ctx.shadowBlur = 20;
    this.ctx.shadowColor = '#FF0055';
    this.ctx.fillStyle = '#FF0055';

    // UFO shape
    this.ctx.fillRect(this.motherShip.x + 8, this.motherShip.y, 32, 8);
    this.ctx.fillRect(this.motherShip.x, this.motherShip.y + 8, 48, 8);
    this.ctx.fillRect(this.motherShip.x + 12, this.motherShip.y + 16, 24, 4);

    this.ctx.shadowBlur = 0;
  }

  private drawBarrierSegment(segment: BarrierSegment) {
    const alpha = segment.health / 3;

    // UV Purple barriers with glow
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = `rgba(157, 0, 255, ${alpha})`;
    this.ctx.fillStyle = `rgba(157, 0, 255, ${alpha})`;
    this.ctx.fillRect(segment.x, segment.y, segment.width, segment.height);

    this.ctx.shadowBlur = 0;
  }

  private drawGameOver() {
    // UV Red with intense glow
    this.ctx.shadowBlur = 30;
    this.ctx.shadowColor = '#FF0055';
    this.ctx.fillStyle = '#FF0055';
    this.ctx.font = 'bold 48px "Courier New"';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('GAME OVER', this.BASE_WIDTH / 2, this.BASE_HEIGHT / 2 - 40);

    // UV Gold with glow
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = '#FFD700';
    this.ctx.fillStyle = '#FFD700';
    this.ctx.font = '24px "Courier New"';
    this.ctx.fillText('Press R to Restart', this.BASE_WIDTH / 2, this.BASE_HEIGHT / 2 + 20);

    this.ctx.shadowBlur = 0;
  }

  private drawPaused() {
    // UV Blue with glow
    this.ctx.shadowBlur = 25;
    this.ctx.shadowColor = '#00F0FF';
    this.ctx.fillStyle = '#00F0FF';
    this.ctx.font = 'bold 48px "Courier New"';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('PAUSED', this.BASE_WIDTH / 2, this.BASE_HEIGHT / 2);

    this.ctx.shadowBlur = 0;
  }

  // Audio functions
  private playSound(frequency: number, duration: number, type: OscillatorType = 'square') {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  private playShootSound() {
    this.playSound(440, 0.1, 'square');
  }

  private playInvaderKilledSound() {
    this.playSound(100, 0.15, 'square');
  }

  private playExplosionSound() {
    this.playSound(150, 0.2, 'sawtooth');
  }

  private playInvaderMoveSound() {
    const freq = this.invaderSound === 0 ? 55 : 45;
    this.invaderSound = 1 - this.invaderSound;
    this.playSound(freq, 0.2, 'square');
  }

  private playMotherShipSound() {
    if (!this.audioContext || this.motherShipSound) return;

    this.motherShipSound = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    this.motherShipSound.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    this.motherShipSound.type = 'sine';
    this.motherShipSound.frequency.value = 100;
    gainNode.gain.value = 0.05;

    this.motherShipSound.start();
  }

  private stopMotherShipSound() {
    if (this.motherShipSound) {
      this.motherShipSound.stop();
      this.motherShipSound = null;
    }
  }

  // User actions
  protected shoot() {
    if (!this.playerBullet.active && !this.gameOver() && !this.paused()) {
      this.playerBullet.x = this.player.x + this.player.width / 2 - 1;
      this.playerBullet.y = this.player.y;
      this.playerBullet.active = true;
      this.playShootSound();
    }
  }

  protected togglePause() {
    if (!this.gameOver()) {
      this.paused.update(p => !p);
    }
  }

  protected restartGame() {
    this.initGame();
  }
}
