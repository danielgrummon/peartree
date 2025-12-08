# Shape Drop - Tetris Game Recreation Guide

## Overview
Shape Drop is a retro-styled Tetris game built with Angular 21+ featuring an Oogie Boogie-inspired aesthetic from "The Nightmare Before Christmas" combined with classic Atari 2600 visual styling.

## Project Setup

### Prerequisites
- Node.js (v18+)
- npm (v10.8.2)
- Angular CLI (v21.0.0)

### Initial Angular Project Configuration
```json
// package.json dependencies
{
  "dependencies": {
    "@angular/common": "^21.0.0",
    "@angular/compiler": "^21.0.0",
    "@angular/core": "^21.0.0",
    "@angular/forms": "^21.0.0",
    "@angular/platform-browser": "^21.0.0",
    "@angular/router": "^21.0.0",
    "rxjs": "~7.8.0",
    "tslib": "^2.3.0"
  },
  "devDependencies": {
    "@angular/build": "^21.0.0",
    "@angular/cli": "^21.0.0",
    "@angular/compiler-cli": "^21.0.0",
    "jsdom": "^27.1.0",
    "typescript": "~5.9.2",
    "vitest": "^4.0.8"
  }
}
```

## Application Structure

### File Structure
```
src/
├── app/
│   ├── tetris/
│   │   ├── tetris.component.ts
│   │   ├── tetris.component.html
│   │   └── tetris.component.css
│   ├── app.ts
│   ├── app.html
│   ├── app.css
│   ├── app.config.ts
│   └── app.routes.ts
├── index.html
├── main.ts
└── styles.css
```

## Color Palette - Oogie Boogie Theme

### Primary Colors
```css
--oogie-black: #000000           /* Primary background */
--oogie-dark-green: #1a3a1a      /* Panel backgrounds */
--oogie-green: #32CD32           /* Lime green accents */
--oogie-lime: #7FFF00            /* Chartreuse - primary glow */
--oogie-purple: #8B008B          /* Dark magenta borders */
--oogie-dark-purple: #4B0082     /* Indigo shadows */
--oogie-gold: #FFD700            /* Gold highlights */
--oogie-burlap: #8B7355          /* Unused - optional texture */
```

### Tetromino Block Colors
```javascript
const COLORS = [
  '#7FFF00', // Chartreuse (I-piece)
  '#32CD32', // Lime green (O-piece)
  '#9370DB', // Medium purple (T-piece)
  '#8B008B', // Dark magenta (L-piece)
  '#FFD700', // Gold (J-piece)
  '#ADFF2F', // Green yellow (S-piece)
  '#4B0082'  // Indigo (Z-piece)
];
```

## Component Implementation

### 1. Main App Component

#### app.ts
```typescript
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TetrisComponent } from './tetris/tetris.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TetrisComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('shape-drop');
}
```

#### app.html
```html
<app-tetris></app-tetris>
<router-outlet />
```

#### app.css
```css
:host {
  display: block;
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100vh;
}
```

### 2. Tetris Game Component

#### Component Architecture
- **Standalone component** using Angular 21+ syntax
- **Canvas-based rendering** for game board
- **Signal-based state management** for reactive updates
- **HostListener** for keyboard controls

#### Key Constants
```typescript
readonly COLS = 10;              // Board width
readonly ROWS = 20;              // Board height
readonly BLOCK_SIZE = 30;        // Pixel size of each block
```

#### Game State (Signals)
```typescript
protected score = signal(0);
protected level = signal(1);
protected lines = signal(0);
protected gameOver = signal(false);
protected isPaused = signal(false);
```

#### Tetromino Shapes (Standard Tetris)
```typescript
private readonly SHAPES = [
  [[1, 1, 1, 1]],              // I-piece
  [[1, 1], [1, 1]],            // O-piece
  [[0, 1, 0], [1, 1, 1]],      // T-piece
  [[1, 0, 0], [1, 1, 1]],      // L-piece
  [[0, 0, 1], [1, 1, 1]],      // J-piece
  [[0, 1, 1], [1, 1, 0]],      // S-piece
  [[1, 1, 0], [0, 1, 1]]       // Z-piece
];
```

#### Core Game Loop
```typescript
// Drop interval calculation
dropInterval = Math.max(100, 1000 - (level() - 1) * 100);

// Game loop using requestAnimationFrame
private gameLoop(currentTime: number): void {
  if (gameOver() || isPaused()) {
    // Skip update but continue loop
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
```

#### Scoring System
```typescript
// Points per lines cleared (multiplied by level)
const points = [0, 40, 100, 300, 1200][linesCleared] * this.level();

// Level up every 10 lines
const newLevel = Math.floor(this.lines() / 10) + 1;
```

#### Keyboard Controls
```typescript
@HostListener('window:keydown', ['$event'])
handleKeyDown(event: KeyboardEvent): void {
  switch (event.key) {
    case 'ArrowLeft':   // Move left
    case 'ArrowRight':  // Move right
    case 'ArrowDown':   // Soft drop
    case 'ArrowUp':     // Rotate
    case ' ':           // Rotate (space)
    case 'Enter':       // Hard drop
    case 'p':          // Pause
    case 'P':          // Pause
  }
}
```

## Visual Design Specifications

### 1. Retro CRT Effects

#### Scanline Overlay
```css
.tetris-container::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.15),
    rgba(0, 0, 0, 0.15) 1px,
    transparent 1px,
    transparent 2px
  );
  pointer-events: none;
  z-index: 1;
}
```

#### Vignette Effect
```css
.tetris-container::after {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  background: radial-gradient(
    ellipse at center,
    transparent 0%,
    rgba(0, 0, 0, 0.5) 100%
  );
  pointer-events: none;
  z-index: 2;
}
```

### 2. Title Styling

#### Main Title
```css
.game-title {
  font-size: 4rem;
  font-weight: bold;
  color: var(--oogie-lime);
  text-shadow:
    0 0 10px var(--oogie-lime),
    0 0 20px var(--oogie-green),
    0 0 30px var(--oogie-green),
    3px 3px 0px var(--oogie-dark-purple);
  letter-spacing: 0.5rem;
  animation: flicker 3s infinite alternate;
}
```

#### Flicker Animation
```css
@keyframes flicker {
  0%, 100% { opacity: 1; }
  41%, 43% { opacity: 0.8; }
  45%, 55% { opacity: 1; }
  57% { opacity: 0.9; }
}
```

#### Decorative Line
```css
.retro-line {
  height: 3px;
  background: linear-gradient(
    90deg,
    transparent,
    var(--oogie-lime),
    var(--oogie-purple),
    var(--oogie-lime),
    transparent
  );
  box-shadow: 0 0 10px var(--oogie-green);
}
```

### 3. Game Board Styling

#### Border and Glow
```css
.game-board-container {
  border: 4px solid var(--oogie-lime);
  box-shadow:
    0 0 20px var(--oogie-lime),
    inset 0 0 20px rgba(127, 255, 0, 0.2);
  background: var(--oogie-black);
}
```

#### Canvas Rendering
```typescript
// Draw block with retro style
private drawBlock(x: number, y: number, color: string): void {
  // Main block fill
  this.ctx.fillStyle = color;
  this.ctx.fillRect(
    x * this.BLOCK_SIZE + 1,
    y * this.BLOCK_SIZE + 1,
    this.BLOCK_SIZE - 2,
    this.BLOCK_SIZE - 2
  );

  // Highlight for depth
  this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  this.ctx.fillRect(
    x * this.BLOCK_SIZE + 1,
    y * this.BLOCK_SIZE + 1,
    this.BLOCK_SIZE - 2,
    4
  );
}
```

#### Grid Lines
```typescript
private drawGrid(): void {
  this.ctx.strokeStyle = 'rgba(127, 255, 0, 0.1)';
  this.ctx.lineWidth = 1;

  // Vertical and horizontal lines
  for (let i = 0; i <= this.COLS; i++) {
    // Draw vertical line at i * BLOCK_SIZE
  }
  for (let i = 0; i <= this.ROWS; i++) {
    // Draw horizontal line at i * BLOCK_SIZE
  }
}
```

### 4. Info Panels

#### Panel Structure
```css
.info-panel {
  background: var(--oogie-dark-green);
  border: 3px solid var(--oogie-green);
  padding: 15px;
  text-align: center;
  box-shadow:
    0 0 10px var(--oogie-green),
    inset 0 0 10px rgba(50, 205, 50, 0.2);
}

.info-label {
  font-size: 1rem;
  color: var(--oogie-lime);
  font-weight: bold;
  letter-spacing: 0.2rem;
  text-shadow: 0 0 5px var(--oogie-lime);
}

.info-value {
  font-size: 2.5rem;
  color: var(--oogie-gold);
  font-weight: bold;
  text-shadow:
    0 0 10px var(--oogie-gold),
    2px 2px 0px var(--oogie-purple);
  font-family: 'Courier New', monospace;
}
```

#### Controls Panel
```css
.controls-panel {
  background: var(--oogie-dark-purple);
  border: 3px solid var(--oogie-purple);
  padding: 15px;
  box-shadow:
    0 0 10px var(--oogie-purple),
    inset 0 0 10px rgba(139, 0, 139, 0.2);
}

.control-key {
  color: var(--oogie-gold);
  font-weight: bold;
  background: rgba(0, 0, 0, 0.5);
  padding: 3px 8px;
  border: 1px solid var(--oogie-gold);
  border-radius: 3px;
  box-shadow: 0 0 5px var(--oogie-gold);
  min-width: 80px;
  text-align: center;
}
```

### 5. Game Overlays

#### Game Over Screen
```css
.game-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.game-over-text {
  font-size: 3rem;
  font-weight: bold;
  color: var(--oogie-lime);
  text-shadow:
    0 0 10px var(--oogie-lime),
    0 0 20px var(--oogie-green),
    3px 3px 0px var(--oogie-purple);
  animation: pulse 1s infinite;
}
```

#### Pulse Animation
```css
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.05);
  }
}
```

### 6. Buttons

#### Retro Button Style
```css
.retro-button {
  background: var(--oogie-green);
  border: 3px solid var(--oogie-lime);
  color: var(--oogie-black);
  font-size: 1.2rem;
  font-weight: bold;
  padding: 12px 30px;
  cursor: pointer;
  font-family: 'Courier New', monospace;
  letter-spacing: 0.2rem;
  box-shadow:
    0 0 10px var(--oogie-lime),
    inset 0 0 10px rgba(127, 255, 0, 0.3);
  transition: all 0.2s;
}

.retro-button:hover {
  background: var(--oogie-lime);
  box-shadow:
    0 0 20px var(--oogie-lime),
    inset 0 0 20px rgba(127, 255, 0, 0.5);
  transform: scale(1.05);
}

.retro-button:active {
  transform: scale(0.98);
  box-shadow:
    0 0 15px var(--oogie-green),
    inset 0 0 15px rgba(50, 205, 50, 0.3);
}
```

### 7. Phosphor Glow Effect

```css
.game-board-container {
  animation: phosphor-glow 2s infinite alternate;
}

@keyframes phosphor-glow {
  0% { filter: brightness(1); }
  100% { filter: brightness(1.05); }
}
```

## Layout Structure

### Main Container
```css
.tetris-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(180deg, #0a0a0a 0%, #1a1a2e 100%);
  padding: 20px;
  font-family: 'Courier New', monospace;
}
```

### Game Wrapper (Horizontal Layout)
```css
.game-wrapper {
  display: flex;
  gap: 30px;
  align-items: flex-start;
  z-index: 3;
}
```

### Responsive Design
```css
@media (max-width: 768px) {
  .game-wrapper {
    flex-direction: column;
    align-items: center;
  }

  .game-title {
    font-size: 2.5rem;
  }

  .game-info {
    width: 100%;
    max-width: 300px;
  }
}
```

## Global Styles (styles.css)

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  font-family: 'Courier New', monospace;
  background: #000000;
}
```

## Game Logic Implementation

### 1. Collision Detection
```typescript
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
```

### 2. Piece Rotation
```typescript
private rotateMatrix(matrix: number[][]): number[][] {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: number[][] = Array.from(
    { length: cols },
    () => Array(rows).fill(0)
  );

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      rotated[x][rows - 1 - y] = matrix[y][x];
    }
  }

  return rotated;
}
```

### 3. Line Clearing
```typescript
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
    const points = [0, 40, 100, 300, 1200][linesCleared] * this.level();
    this.score.set(this.score() + points);

    const newLevel = Math.floor(this.lines() / 10) + 1;
    if (newLevel !== this.level()) {
      this.level.set(newLevel);
    }
  }
}
```

### 4. Hard Drop
```typescript
private hardDrop(): void {
  if (!this.currentPiece) return;

  while (!this.checkCollision(this.currentPiece)) {
    this.currentPiece.position.y++;
  }
  this.currentPiece.position.y--;

  this.mergePiece();
  this.clearLines();
  this.spawnPiece();
}
```

## HTML Template Structure

### Main Layout
```html
<div class="tetris-container">
  <div class="game-header">
    <h1 class="game-title">SHAPE DROP</h1>
    <div class="retro-line"></div>
  </div>

  <div class="game-wrapper">
    <!-- Game Board -->
    <div class="game-board-container">
      <canvas id="tetris-canvas"></canvas>
      <!-- Overlays for game over and pause -->
    </div>

    <!-- Info Panel -->
    <div class="game-info">
      <!-- Score, Level, Lines panels -->
      <!-- Controls panel -->
      <!-- Restart button -->
    </div>
  </div>
</div>
```

## Canvas Dimensions
```html
<canvas
  id="tetris-canvas"
  [width]="COLS * BLOCK_SIZE"    <!-- 300px (10 * 30) -->
  [height]="ROWS * BLOCK_SIZE"   <!-- 600px (20 * 30) -->
></canvas>
```

## Typography
- **Primary Font**: 'Courier New', monospace
- **Title Size**: 4rem (desktop), 2.5rem (mobile)
- **Info Label**: 1rem with 0.2rem letter-spacing
- **Info Value**: 2.5rem
- **Button**: 1.2rem with 0.2rem letter-spacing
- **All text**: Bold weight for emphasis

## Key Design Principles

1. **Authenticity**: Capture the chunky, pixelated aesthetic of Atari 2600
2. **Atmosphere**: Dark, eerie Oogie Boogie vibe with glowing elements
3. **Glow Effects**: Extensive use of text-shadow and box-shadow for neon look
4. **Retro Feel**: CRT effects, scanlines, phosphor glow
5. **Color Harmony**: Greens, purples, and gold work together for spooky feel
6. **Readability**: Despite retro styling, maintain clear UI hierarchy

## Testing Checklist

- [ ] All 7 tetromino shapes spawn correctly
- [ ] Pieces rotate without clipping through boundaries
- [ ] Line clearing works for 1-4 lines simultaneously
- [ ] Score increases correctly based on lines cleared
- [ ] Level increases every 10 lines
- [ ] Drop speed increases with level
- [ ] Hard drop places piece instantly
- [ ] Pause freezes game state
- [ ] Game over triggers when piece can't spawn
- [ ] Restart resets all game state
- [ ] All keyboard controls respond correctly
- [ ] Responsive design works on mobile devices
- [ ] Visual effects render without performance issues

## Performance Considerations

- Canvas rendering is optimized with requestAnimationFrame
- Only redraw when game state changes
- Use CSS transforms for animations when possible
- Limit box-shadow layers to maintain 60fps
- Test on lower-end devices to ensure smooth gameplay

## Browser Compatibility

- Modern browsers with ES2020+ support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Deployment

```bash
# Build for production
ng build --configuration production

# Output directory
dist/shape-drop/browser/
```

## Future Enhancement Ideas

- Next piece preview
- Ghost piece (shows where piece will land)
- Hold piece functionality
- High score persistence (localStorage)
- Sound effects and music
- Touch controls for mobile
- Particle effects on line clear
- Progressive difficulty modes
- Multiplayer support

---

**Created for**: Angular 21+ with standalone components
**Theme**: Oogie Boogie (Nightmare Before Christmas) + Atari 2600
**Last Updated**: 2025-12-07
