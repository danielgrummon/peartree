import { Component, HostListener, OnDestroy, OnInit, signal } from '@angular/core';

enum GameState {
  READY = 'READY',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
}

interface Position {
  x: number;
  y: number;
}

@Component({
  selector: 'app-snake',
  imports: [],
  templateUrl: './snake.html',
  styleUrl: './snake.css',
})
export class Snake implements OnInit, OnDestroy {
  protected readonly GameState = GameState;
  protected readonly GRID_SIZE = 20;
  protected readonly INITIAL_SPEED = 150;
  protected readonly SPEED_INCREMENT = 5;
  protected readonly MIN_SPEED = 50;

  protected gameState = signal<GameState>(GameState.READY);
  protected score = signal(0);
  protected highScore = signal(0);
  protected gridWidth = signal(0);
  protected gridHeight = signal(0);
  protected snake = signal<Position[]>([]);
  protected apple = signal<Position>({ x: 0, y: 0 });
  protected isNewHighScore = signal(false);

  private direction = { x: 1, y: 0 };
  private nextDirection = { x: 1, y: 0 };
  private speed = this.INITIAL_SPEED;
  private gameInterval: any = null;
  private audioContext: AudioContext | null = null;

  ngOnInit(): void {
    this.loadHighScore();
    this.calculateGrid();
    this.initializeGame();
    this.initAudio();
    this.startGame();
  }

  ngOnDestroy(): void {
    this.stopGame();
    if (this.audioContext) {
      this.audioContext.close();
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.gameState() === GameState.PLAYING) {
      this.pauseGame();
    }
    this.calculateGrid();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const state = this.gameState();

    // Prevent default for all game keys
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' ', 'p'].includes(
        event.key.toLowerCase()
      )
    ) {
      event.preventDefault();
    }

    // Direction controls during gameplay
    if (state === GameState.PLAYING) {
      switch (event.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (this.direction.y === 0) {
            this.nextDirection = { x: 0, y: -1 };
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (this.direction.y === 0) {
            this.nextDirection = { x: 0, y: 1 };
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (this.direction.x === 0) {
            this.nextDirection = { x: -1, y: 0 };
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (this.direction.x === 0) {
            this.nextDirection = { x: 1, y: 0 };
          }
          break;
        case ' ':
        case 'p':
        case 'P':
          this.pauseGame();
          break;
      }
    }

    // Pause/Resume
    if (state === GameState.PAUSED && (event.key === ' ' || event.key === 'p' || event.key === 'P')) {
      this.resumeGame();
    }

    // Start game
    if (state === GameState.READY && (event.key === ' ' || event.key === 'Enter')) {
      this.startGame();
    }

    // Restart game
    if (state === GameState.GAME_OVER && (event.key === ' ' || event.key === 'Enter')) {
      this.restartGame();
    }
  }

  private calculateGrid(): void {
    const width = Math.floor(window.innerWidth / this.GRID_SIZE);
    const height = Math.floor(window.innerHeight / this.GRID_SIZE);
    this.gridWidth.set(width);
    this.gridHeight.set(height);
  }

  private initializeGame(): void {
    const centerX = Math.floor(this.gridWidth() / 2);
    const centerY = Math.floor(this.gridHeight() / 2);

    this.snake.set([
      { x: centerX, y: centerY },
      { x: centerX - 1, y: centerY },
      { x: centerX - 2, y: centerY },
    ]);

    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.speed = this.INITIAL_SPEED;
    this.score.set(0);
    this.isNewHighScore.set(false);
    this.spawnApple();
  }

  private spawnApple(): void {
    let newApple: Position;
    do {
      newApple = {
        x: Math.floor(Math.random() * this.gridWidth()),
        y: Math.floor(Math.random() * this.gridHeight()),
      };
    } while (this.snake().some((segment) => segment.x === newApple.x && segment.y === newApple.y));

    this.apple.set(newApple);
  }

  private startGame(): void {
    this.gameState.set(GameState.PLAYING);
    this.startGameLoop();
  }

  private pauseGame(): void {
    this.gameState.set(GameState.PAUSED);
    this.stopGame();
  }

  private resumeGame(): void {
    this.gameState.set(GameState.PLAYING);
    this.startGameLoop();
  }

  private restartGame(): void {
    this.initializeGame();
    this.startGame();
  }

  private startGameLoop(): void {
    this.stopGame();
    this.gameInterval = setInterval(() => this.gameLoop(), this.speed);
  }

  private stopGame(): void {
    if (this.gameInterval) {
      clearInterval(this.gameInterval);
      this.gameInterval = null;
    }
  }

  private gameLoop(): void {
    this.direction = { ...this.nextDirection };

    const head = this.snake()[0];
    const newHead: Position = {
      x: head.x + this.direction.x,
      y: head.y + this.direction.y,
    };

    // Check wall collision
    if (
      newHead.x < 0 ||
      newHead.x >= this.gridWidth() ||
      newHead.y < 0 ||
      newHead.y >= this.gridHeight()
    ) {
      this.gameOver();
      return;
    }

    // Check self collision
    if (this.snake().some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
      this.gameOver();
      return;
    }

    const newSnake = [newHead, ...this.snake()];

    // Check apple collision
    if (newHead.x === this.apple().x && newHead.y === this.apple().y) {
      this.score.update((s) => s + 10);
      this.checkHighScore();
      this.playEatSound();
      this.spawnApple();

      // Increase speed
      if (this.speed > this.MIN_SPEED) {
        this.speed = Math.max(this.MIN_SPEED, this.speed - this.SPEED_INCREMENT);
        this.startGameLoop();
      }
    } else {
      newSnake.pop();
    }

    this.snake.set(newSnake);
  }

  private gameOver(): void {
    this.gameState.set(GameState.GAME_OVER);
    this.stopGame();
    this.playGameOverSound();
    this.saveHighScore();
  }

  private checkHighScore(): void {
    if (this.score() > this.highScore()) {
      this.highScore.set(this.score());
      this.isNewHighScore.set(true);
    }
  }

  private loadHighScore(): void {
    const saved = localStorage.getItem('snakeHighScore');
    if (saved) {
      this.highScore.set(parseInt(saved, 10));
    }
  }

  private saveHighScore(): void {
    if (this.score() > this.highScore()) {
      this.highScore.set(this.score());
      localStorage.setItem('snakeHighScore', this.score().toString());
    }
  }

  private initAudio(): void {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  private playEatSound(): void {
    if (!this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        400,
        this.audioContext.currentTime + 0.1
      );

      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.1);
    } catch (e) {
      console.warn('Error playing eat sound', e);
    }
  }

  private playGameOverSound(): void {
    if (!this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        100,
        this.audioContext.currentTime + 0.5
      );

      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.5);
    } catch (e) {
      console.warn('Error playing game over sound', e);
    }
  }
}
