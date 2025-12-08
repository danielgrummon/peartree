import { Component, OnInit, OnDestroy, HostListener, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Position {
  x: number;
  y: number;
}

interface Piece {
  shape: number[][];
  color: string;
  position: Position;
}

@Component({
  selector: 'app-shape-drop',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './shape-drop.component.html',
  styleUrl: './shape-drop.component.css'
})
export class ShapeDropComponent implements OnInit, OnDestroy {
  // Canvas references
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;

  // Audio context
  private audioContext!: AudioContext;

  // Game board dimensions
  readonly COLS = 10;
  readonly ROWS = 20;
  readonly BLOCK_SIZE = 30;

  // Game state signals
  protected score = signal(0);
  protected level = signal(1);
  protected lines = signal(0);
  protected gameOver = signal(false);
  protected isPaused = signal(false);

  // Game board
  private board: number[][] = [];

  // Current piece
  private currentPiece: Piece | null = null;

  // Game loop
  private gameLoopId: number | null = null;
  private lastTime = 0;
  private dropInterval = 1000; // 1 second initially

  // Tetromino shapes
  private readonly SHAPES = [
    [[1, 1, 1, 1]], // I
    [[1, 1], [1, 1]], // O
    [[0, 1, 0], [1, 1, 1]], // T
    [[1, 0, 0], [1, 1, 1]], // L
    [[0, 0, 1], [1, 1, 1]], // J
    [[0, 1, 1], [1, 1, 0]], // S
    [[1, 1, 0], [0, 1, 1]]  // Z
  ];

  // Oogie Boogie inspired colors (dark greens, purples, yellows, blacks)
  private readonly COLORS = [
    '#7FFF00', // Chartreuse (bright green)
    '#32CD32', // Lime green
    '#9370DB', // Medium purple
    '#8B008B', // Dark magenta
    '#FFD700', // Gold
    '#ADFF2F', // Green yellow
    '#4B0082'  // Indigo
  ];

  constructor() {
    effect(() => {
      // Update drop interval based on level
      this.dropInterval = Math.max(100, 1000 - (this.level() - 1) * 100);
    });
  }

  ngOnInit(): void {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.initGame();
  }

  ngOnDestroy(): void {
    this.stopGameLoop();
    if (this.audioContext) {
      this.audioContext.close();
    }
  }

  private initGame(): void {
    // Initialize board
    this.board = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(0));

    // Reset game state
    this.score.set(0);
    this.level.set(1);
    this.lines.set(0);
    this.gameOver.set(false);
    this.isPaused.set(false);

    // Get canvas after view init
    setTimeout(() => {
      const canvas = document.getElementById('shape-drop-canvas') as HTMLCanvasElement;
      if (canvas) {
        this.canvas = canvas;
        const context = canvas.getContext('2d');
        if (context) {
          this.ctx = context;
          this.spawnPiece();
          this.startGameLoop();
        }
      }
    });
  }

  private startGameLoop(): void {
    this.lastTime = performance.now();
    this.gameLoopId = requestAnimationFrame((time) => this.gameLoop(time));
  }

  private stopGameLoop(): void {
    if (this.gameLoopId !== null) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }
  }

  private gameLoop(currentTime: number): void {
    if (this.gameOver() || this.isPaused()) {
      this.gameLoopId = requestAnimationFrame((time) => this.gameLoop(time));
      return;
    }

    const deltaTime = currentTime - this.lastTime;

    if (deltaTime > this.dropInterval) {
      this.moveDown();
      this.lastTime = currentTime;
    }

    this.draw();
    this.gameLoopId = requestAnimationFrame((time) => this.gameLoop(time));
  }

  private spawnPiece(): void {
    const shapeIndex = Math.floor(Math.random() * this.SHAPES.length);
    const shape = this.SHAPES[shapeIndex];
    const color = this.COLORS[shapeIndex];

    this.currentPiece = {
      shape,
      color,
      position: { x: Math.floor(this.COLS / 2) - Math.floor(shape[0].length / 2), y: 0 }
    };

    // Check if game over
    if (this.checkCollision(this.currentPiece)) {
      this.gameOver.set(true);
      this.playGameOverSound();
    }
  }

  private draw(): void {
    if (!this.ctx) return;

    // Clear canvas
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw board
    this.drawBoard();

    // Draw current piece
    if (this.currentPiece) {
      this.drawPiece(this.currentPiece);
    }

    // Draw grid lines for retro look
    this.drawGrid();
  }

  private drawBoard(): void {
    for (let row = 0; row < this.ROWS; row++) {
      for (let col = 0; col < this.COLS; col++) {
        if (this.board[row][col]) {
          const colorIndex = this.board[row][col] - 1;
          this.drawBlock(col, row, this.COLORS[colorIndex]);
        }
      }
    }
  }

  private drawPiece(piece: Piece): void {
    piece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          this.drawBlock(piece.position.x + x, piece.position.y + y, piece.color);
        }
      });
    });
  }

  private drawBlock(x: number, y: number, color: string): void {
    // Draw block with retro Atari 2600 style
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      x * this.BLOCK_SIZE + 1,
      y * this.BLOCK_SIZE + 1,
      this.BLOCK_SIZE - 2,
      this.BLOCK_SIZE - 2
    );

    // Add slight highlight for depth
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    this.ctx.fillRect(
      x * this.BLOCK_SIZE + 1,
      y * this.BLOCK_SIZE + 1,
      this.BLOCK_SIZE - 2,
      4
    );
  }

  private drawGrid(): void {
    this.ctx.strokeStyle = 'rgba(127, 255, 0, 0.1)';
    this.ctx.lineWidth = 1;

    // Vertical lines
    for (let i = 0; i <= this.COLS; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(i * this.BLOCK_SIZE, 0);
      this.ctx.lineTo(i * this.BLOCK_SIZE, this.ROWS * this.BLOCK_SIZE);
      this.ctx.stroke();
    }

    // Horizontal lines
    for (let i = 0; i <= this.ROWS; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, i * this.BLOCK_SIZE);
      this.ctx.lineTo(this.COLS * this.BLOCK_SIZE, i * this.BLOCK_SIZE);
      this.ctx.stroke();
    }
  }

  private checkCollision(piece: Piece): boolean {
    return piece.shape.some((row, y) => {
      return row.some((value, x) => {
        if (!value) return false;

        const newX = piece.position.x + x;
        const newY = piece.position.y + y;

        return (
          newX < 0 ||
          newX >= this.COLS ||
          newY >= this.ROWS ||
          (newY >= 0 && this.board[newY][newX])
        );
      });
    });
  }

  private moveDown(): void {
    if (!this.currentPiece) return;

    this.currentPiece.position.y++;

    if (this.checkCollision(this.currentPiece)) {
      this.currentPiece.position.y--;
      this.playDropSound();
      this.mergePiece();
      this.clearLines();
      this.spawnPiece();
    }
  }

  private moveLeft(): void {
    if (!this.currentPiece) return;

    this.currentPiece.position.x--;
    if (this.checkCollision(this.currentPiece)) {
      this.currentPiece.position.x++;
    } else {
      this.playMoveSound();
    }
  }

  private moveRight(): void {
    if (!this.currentPiece) return;

    this.currentPiece.position.x++;
    if (this.checkCollision(this.currentPiece)) {
      this.currentPiece.position.x--;
    } else {
      this.playMoveSound();
    }
  }

  private rotate(): void {
    if (!this.currentPiece) return;

    const originalShape = this.currentPiece.shape;
    this.currentPiece.shape = this.rotateMatrix(this.currentPiece.shape);

    if (this.checkCollision(this.currentPiece)) {
      this.currentPiece.shape = originalShape;
    } else {
      this.playRotateSound();
    }
  }

  private rotateMatrix(matrix: number[][]): number[][] {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const rotated: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        rotated[x][rows - 1 - y] = matrix[y][x];
      }
    }

    return rotated;
  }

  private mergePiece(): void {
    if (!this.currentPiece) return;

    const colorIndex = this.COLORS.indexOf(this.currentPiece.color) + 1;

    this.currentPiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          const boardY = this.currentPiece!.position.y + y;
          const boardX = this.currentPiece!.position.x + x;
          if (boardY >= 0) {
            this.board[boardY][boardX] = colorIndex;
          }
        }
      });
    });
  }

  private clearLines(): void {
    let linesCleared = 0;

    for (let row = this.ROWS - 1; row >= 0; row--) {
      if (this.board[row].every(cell => cell !== 0)) {
        this.board.splice(row, 1);
        this.board.unshift(Array(this.COLS).fill(0));
        linesCleared++;
        row++; // Check the same row again
      }
    }

    if (linesCleared > 0) {
      this.lines.set(this.lines() + linesCleared);
      this.playLineClearSound(linesCleared);

      // Scoring: 40, 100, 300, 1200 for 1, 2, 3, 4 lines
      const points = [0, 40, 100, 300, 1200][linesCleared] * this.level();
      this.score.set(this.score() + points);

      // Level up every 10 lines
      const newLevel = Math.floor(this.lines() / 10) + 1;
      if (newLevel !== this.level()) {
        this.level.set(newLevel);
        this.playLevelUpSound();
      }
    }
  }

  private hardDrop(): void {
    if (!this.currentPiece) return;

    while (!this.checkCollision(this.currentPiece)) {
      this.currentPiece.position.y++;
    }
    this.currentPiece.position.y--;

    this.playDropSound();
    this.mergePiece();
    this.clearLines();
    this.spawnPiece();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent): void {
    if (this.gameOver()) return;

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        this.moveLeft();
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.moveRight();
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.moveDown();
        break;
      case 'ArrowUp':
      case ' ':
        event.preventDefault();
        this.rotate();
        break;
      case 'Enter':
        event.preventDefault();
        this.hardDrop();
        break;
      case 'p':
      case 'P':
        event.preventDefault();
        this.togglePause();
        break;
    }
  }

  protected togglePause(): void {
    this.isPaused.set(!this.isPaused());
  }

  protected restart(): void {
    this.stopGameLoop();
    this.initGame();
  }

  // Audio methods
  private playSound(frequency: number, duration: number, type: OscillatorType = 'square', volume: number = 0.15): void {
    if (!this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.type = type;
      oscillator.frequency.value = frequency;

      gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);
    } catch (e) {
      // Silently handle audio errors
    }
  }

  private playMoveSound(): void {
    this.playSound(200, 0.05, 'square', 0.1);
  }

  private playRotateSound(): void {
    this.playSound(300, 0.08, 'square', 0.12);
  }

  private playDropSound(): void {
    this.playSound(150, 0.1, 'square', 0.15);
  }

  private playLineClearSound(lines: number): void {
    const baseFreq = 400;
    for (let i = 0; i < lines; i++) {
      setTimeout(() => {
        this.playSound(baseFreq + (i * 100), 0.15, 'sine', 0.2);
      }, i * 80);
    }
  }

  private playLevelUpSound(): void {
    const frequencies = [400, 500, 600, 700, 800];
    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        this.playSound(freq, 0.15, 'sine', 0.18);
      }, index * 100);
    });
  }

  private playGameOverSound(): void {
    const frequencies = [400, 350, 300, 250, 200];
    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        this.playSound(freq, 0.2, 'sawtooth', 0.15);
      }, index * 150);
    });
  }
}
