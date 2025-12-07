# Space Rocks Game - Complete Recreation Prompt

## Project Overview
Create a classic Asteroids-style arcade game called "Space Rocks" using Angular 21. This is a variation on the Atari 2600 video game with a retro arcade aesthetic featuring vibrant neon colors, HTML5 Canvas rendering, and Web Audio API sound effects. The application will be deployed to GitHub Pages.

---

## Technology Stack

### Core Framework
- **Angular**: 21.0.0
- **TypeScript**: 5.9.2
- **RxJS**: 7.8.0
- **zone.js**: 0.16.0 (IMPORTANT: Run `npm install zone.js` during installation)

### Build Tools
- **@angular/build**: 21.0.0 (with Vite)
- **@angular/cli**: 21.0.0
- **Vitest**: 4.0.8 (for testing)
- **jsdom**: 27.1.0

### Package Manager
- **npm**: 10.8.2

---

## Color Palette & Visual Design

### Primary Colors (Retro Arcade Theme)
- **Background**: Pure black (`#000000`)
- **Primary Accent**: Bright green (`#00FF00`) - Used for ship and main titles
- **Secondary Accent**: Cyan/Turquoise (`#00FFFF`) - Used for arcade menu buttons
- **Tertiary Accent**: Magenta/Purple (`#FF00FF`) - Used for arcade title
- **Game Objects**:
  - Ship body: `#00FF00` (bright green)
  - Ship outline: `#00AA00` (darker green)
  - Asteroids fill: `#8B4513` (saddle brown)
  - Asteroids outline: `#654321` (dark brown)
  - Bullets: White (`#FFFFFF`)
  - Thrust flame gradient: `#FFA500` (orange) → `#FFFF00` (yellow)
  - Particles: White with alpha fade
  - UI text: White (`#FFFFFF`)

### Typography
- **Font Family**: "Courier New", monospace (throughout entire application)
- **Font Sizes**:
  - Main title: 72px
  - Arcade title: 48px
  - Game over text: 48px
  - Subtitle/button: 20-24px
  - UI elements: 14-20px
- **Letter Spacing**: 2-8px for authentic arcade feel
- **Font Weight**: Bold for headings and buttons

### Visual Effects
- **Neon Glow Effect**: Use multiple box shadows
  ```css
  text-shadow: 0 0 20px #00FF00, 0 0 40px #00FF00;
  ```
- **Animations**:
  - `glow`: 2s infinite alternate pulse on "SPACE ROCKS" title
  - `arcadeGlow`: 2s infinite alternate pulse on "ARCADE GAMES" title
  - `fadeIn`: 1s ease-in entrance animation
  - `blink`: 1.5s opacity pulse (1 to 0.3) on footer text
- **Button Hover Effects**:
  - Scale transform (1.05)
  - Increased glow shadows
  - Gradient color intensification
- **Button Active State**: Scale down to 0.95

### Canvas Styling
- **Cursor**: Crosshair
- **Size**: Full viewport (100vw × 100vh)
- **Background**: Pure black (`#000000`)

---

## Application Architecture

### Component Structure (Standalone Components)
```
App (Root Component)
└── HomeComponent (Arcade Menu)
    └── SpaceRocksHomeComponent (Game Menu)
        └── SpaceRocksGameComponent (Game Engine)
```

### File Structure
```
src/
├── app/
│   ├── app.ts                          # Root component (11 lines)
│   ├── app.config.ts                   # Dependency injection config
│   ├── app.routes.ts                   # Empty routes (no routing used)
│   ├── app.html                        # Root template
│   ├── app.css                         # Root styles (host sizing)
│   ├── home/
│   │   ├── home.component.ts           # Arcade selector (23 lines)
│   │   ├── home.component.html         # Arcade menu template
│   │   └── home.component.css          # Arcade styling (135 lines)
│   ├── space-rocks-home/
│   │   ├── space-rocks-home.component.ts    # Game menu (27 lines)
│   │   ├── space-rocks-home.component.html  # Menu template (42 lines)
│   │   └── space-rocks-home.component.css   # Menu styling (150 lines)
│   └── space-rocks-game/
│       ├── space-rocks-game.component.ts    # Core game engine (680 lines)
│       ├── space-rocks-game.component.html  # Canvas template
│       └── space-rocks-game.component.css   # Game styling (76 lines)
├── index.html                          # HTML entry point
└── styles.css                          # Global reset styles (17 lines)
```

---

## Game Mechanics & Physics

### Core Gameplay Loop
- **Frame Rate**: 60 FPS using `requestAnimationFrame`
- **Game Loop Structure**:
  ```typescript
  gameLoop():
    if (!paused && !gameOver):
      update()  // Physics, collisions, logic
    draw()      // Render all objects
    requestAnimationFrame(gameLoop)
  ```

### Game Constants
```typescript
SHIP_SIZE = 15              // Ship radius
SHIP_THRUST = 0.15          // Acceleration per frame
SHIP_TURN_SPEED = 0.08      // Rotation radians per frame
FRICTION = 0.98             // Velocity multiplier (deceleration)
BULLET_SPEED = 7            // Bullet velocity
BULLET_LIFE = 60            // Frames before bullet expires
SHOT_DELAY = 250            // Milliseconds between shots
FPS = 60                    // Target frame rate
```

### Physics System

#### Movement
- **Position Update**: `pos.x += vel.x`, `pos.y += vel.y`
- **Thrust Acceleration**:
  ```typescript
  vel.x += cos(angle) * SHIP_THRUST
  vel.y += sin(angle) * SHIP_THRUST
  ```
- **Friction**: `vel *= 0.98` (applied every frame)
- **Screen Wrapping**: Objects teleport to opposite edge when moving off-screen
  ```typescript
  if (pos.x < 0) pos.x = canvas.width
  if (pos.x > canvas.width) pos.x = 0
  if (pos.y < 0) pos.y = canvas.height
  if (pos.y > canvas.height) pos.y = 0
  ```

#### Collision Detection
- **Method**: Circle-based (simple distance check)
- **Formula**: `distance = sqrt(dx² + dy²); collision = distance < r1 + r2`
- **Collisions Checked**:
  - Bullets vs. Asteroids (bullet radius: 2, asteroid radius: 15-40)
  - Ship vs. Asteroids (ship radius: 15, asteroid radius: 15-40)

### Game Objects

#### Ship Interface
```typescript
interface Ship {
  pos: Vector;        // { x: number, y: number }
  vel: Vector;        // Velocity
  angle: number;      // Rotation in radians (starts at -Math.PI/2)
  thrust: boolean;    // Is thrust active?
  radius: number;     // 15 (for collisions)
}
```

**Ship Rendering**:
- Green triangle pointing forward
- Size: 15px radius
- Body: Bright green (`#00FF00`) fill
- Outline: Dark green (`#00AA00`) stroke (2px)
- Thrust flame (when active):
  - Orange-to-yellow gradient triangle
  - Drawn behind ship
  - Points: `[(-SHIP_SIZE/2, 0), (-SHIP_SIZE*1.5, -SHIP_SIZE/3), (-SHIP_SIZE*1.8, 0), (-SHIP_SIZE*1.5, SHIP_SIZE/3)]`

#### Asteroid Interface
```typescript
interface Asteroid {
  pos: Vector;
  vel: Vector;
  angle: number;              // Current rotation
  rotationSpeed: number;      // Rotation velocity (±0.05 radians/frame)
  radius: number;             // 40 (large), 25 (medium), 15 (small)
  size: 'large' | 'medium' | 'small';
  points: Vector[];           // 8 randomized polygon points
}
```

**Asteroid Creation**:
- **Sizes**:
  - Large: radius 40, speed multiplier 1
  - Medium: radius 25, speed multiplier 1.5
  - Small: radius 15, speed multiplier 2
- **Shape Generation**: 8 points with random variation (70-100% of radius)
- **Speed**: Base speed × (0.5 + random 0.5)
- **Random Direction**: Random angle 0 to 2π
- **Spawn Distance**: Minimum 150px from ship center

**Asteroid Rendering**:
- Jagged polygon with 8 randomized points
- Fill: Saddle brown (`#8B4513`)
- Outline: Dark brown (`#654321`) stroke (2px)
- Continuous rotation at `rotationSpeed`

**Asteroid Splitting**:
- Large → 2 Medium asteroids
- Medium → 2 Small asteroids
- Small → Destroyed (no split)

#### Bullet Interface
```typescript
interface Bullet {
  pos: Vector;
  vel: Vector;
  life: number;    // Countdown from 60 frames
}
```

**Bullet Creation**:
- Spawns at ship nose: `ship.pos + cos(angle) * ship.radius`
- Velocity: Ship's velocity + bullet speed in ship's direction
- Rendered as 2×2px white square

#### Particle Interface
```typescript
interface Particle {
  pos: Vector;
  vel: Vector;
  life: number;      // Countdown frames
  maxLife: number;   // For alpha calculation
}
```

**Explosion Particle System**:
- **Count**: 8 for asteroids, 20 for ship
- **Distribution**: Radial (evenly spaced around circle)
- **Speed**: 2-4 pixels/frame
- **Drag**: 0.98 multiplier per frame
- **Rendering**: 2×2px white squares with alpha fade (`alpha = life / maxLife`)

### Scoring System
- **Large Asteroid**: 20 points
- **Medium Asteroid**: 50 points
- **Small Asteroid**: 100 points

### Lives System
- **Starting Lives**: 3
- **Ship Respawn**: Center of screen with zero velocity
- **Game Over**: When lives reach 0

### Level Progression
- **Start**: 4 large asteroids
- **Level Complete**: All asteroids destroyed
- **Next Level**: Spawn `4 + level` large asteroids
- **Example**: Level 1 = 4 asteroids, Level 2 = 5 asteroids, Level 3 = 6 asteroids

---

## Input Controls

### Keyboard Mapping
- **Thrust**: Arrow Up OR W
- **Rotate Left**: Arrow Left OR A
- **Rotate Right**: Arrow Right OR D
- **Fire**: Space OR Spacebar
- **Pause**: P
- **Restart** (when game over): R
- **Exit to Menu**: ESC

### Event Handling
```typescript
keys: { [key: string]: boolean } = {}

handleKeyDown(e: KeyboardEvent):
  keys[e.key.toLowerCase()] = true
  if (e.key === ' '): shoot()
  if (e.key === 'r' && gameOver): initGame()
  if (e.key === 'p'): paused = !paused
  if (e.key === 'Escape'): exitGame()

handleKeyUp(e: KeyboardEvent):
  keys[e.key.toLowerCase()] = false
```

### Shot Delay Mechanism
- Minimum 250ms between shots
- Track last shot timestamp
- Ignore shoot requests within delay window

---

## Sound Effects (Web Audio API)

### Audio Context
```typescript
audioContext = new (window.AudioContext || window.webkitAudioContext)()
```

### Shoot Sound
- **Type**: Sine wave oscillator
- **Frequency**: 800Hz → 100Hz (exponential ramp over 0.1s)
- **Gain**: 0.3 → 0.01 (exponential ramp over 0.1s)
- **Duration**: 0.1 seconds

```typescript
oscillator.frequency.setValueAtTime(800, currentTime)
oscillator.frequency.exponentialRampToValueAtTime(100, currentTime + 0.1)
gainNode.gain.setValueAtTime(0.3, currentTime)
gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.1)
```

### Explosion Sound
- **Type**: Sawtooth wave oscillator
- **Frequency**: 200Hz → 50Hz (exponential ramp over 0.3s)
- **Gain**: 0.5 → 0.01 (exponential ramp over 0.3s)
- **Duration**: 0.3 seconds

```typescript
oscillator.type = 'sawtooth'
oscillator.frequency.setValueAtTime(200, currentTime)
oscillator.frequency.exponentialRampToValueAtTime(50, currentTime + 0.3)
gainNode.gain.setValueAtTime(0.5, currentTime)
gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.3)
```

### Thrust Sound
- **Type**: Sawtooth wave oscillator
- **Frequency**: Constant 100Hz
- **Gain**: 0.1 (constant)
- **Duration**: 100ms (triggered while key held)
- **Throttling**: Only plays if not already playing

```typescript
oscillator.type = 'sawtooth'
oscillator.frequency.setValueAtTime(100, currentTime)
gainNode.gain.setValueAtTime(0.1, currentTime)
// Stop after 100ms timeout
```

---

## UI Components

### Arcade Menu (HomeComponent)
**Layout**:
- Centered flex column
- Black background (`#000000`)
- Full viewport height/width

**Elements**:
1. **Title**: "ARCADE GAMES"
   - Font: 48px, bold, magenta (`#FF00FF`)
   - Letter spacing: 8px
   - Text shadow glow with animation (pulse between 2 levels)

2. **Game List**:
   - Single button: "SPACE ROCKS"
   - Icon: 🪨 (rock emoji with cyan drop shadow)
   - Gradient: Cyan (`#00FFFF`) to darker cyan (`#00CCCC`)
   - Border: 3px solid cyan
   - Hover: Scale 1.05, increased glow

3. **Footer**:
   - Text: "SELECT A GAME TO START"
   - Cyan color, 14px
   - Blinking animation (opacity 1 ↔ 0.3)

### Game Menu (SpaceRocksHomeComponent)
**Layout**:
- Centered content
- Black background
- Fade-in animation (1s)

**Elements**:
1. **Title**: "SPACE ROCKS"
   - Font: 72px, bright green (`#00FF00`)
   - Letter spacing: 8px
   - Animated green glow (pulse effect)

2. **Subtitle**: "Classic Arcade Game"
   - Font: 20px, brown (`#8B4513`)
   - Letter spacing: 4px

3. **Start Button**:
   - Text: "START GAME"
   - Font: 24px, bold, black text
   - Background: Bright green (`#00FF00`)
   - Border: 4px solid dark green (`#00AA00`)
   - Padding: 20px × 60px
   - Hover: Darker green, scale 1.1, increased glow

4. **Controls Info Box**:
   - Border: 2px solid green
   - Background: Semi-transparent green (`rgba(0, 255, 0, 0.05)`)
   - Padding: 30px
   - **Heading**: "CONTROLS" (20px, green, letter-spacing 4px)
   - **Control Items**: Flex row with 40px gap
     - **Key**: Dark gray box (`#333333`) with green text, 80px min-width
     - **Action**: Light gray text (`#CCCCCC`), 120px min-width
   - **Controls List**:
     - ↑ / W → Thrust
     - ← / A → Rotate Left
     - → / D → Rotate Right
     - SPACE → Fire
     - P → Pause
     - ESC → Exit to Menu

5. **Back Button** (top-left corner):
   - Text: "← BACK TO ARCADE"
   - Green gradient button
   - Position: absolute, top 20px, left 20px

### Game Canvas (SpaceRocksGameComponent)

**Canvas UI Overlay** (drawn on canvas):
1. **Top-left Stats**:
   - SCORE: {score} (20px, white, at 20, 30)
   - LIVES: {lives} (20px, white, at 20, 60)
   - LEVEL: {level} (20px, white, at 20, 90)

2. **Game Over Screen** (centered):
   - "GAME OVER" (48px, white, centered)
   - "Press R to Restart" (24px, white, centered, 50px below)

3. **Pause Screen** (centered):
   - "PAUSED" (48px, white, centered)
   - "Press P to Resume" (24px, white, centered, 50px below)

**HTML Overlay Elements**:
1. **Instructions Box** (bottom-right):
   - Position: absolute, bottom 20px, right 20px
   - Black background with 70% opacity
   - White border (2px)
   - White text (14px)
   - Border radius: 5px
   - Pointer events: none (non-interactive)

2. **Back Button** (top-right):
   - Same styling as menu back button
   - Triggers `exitGame()` output event

---

## State Management

### Angular Signals (Reactive State)
```typescript
score = signal(0)           // Current score
lives = signal(3)           // Remaining lives
level = signal(1)           // Current level
gameOverState = signal(false)  // Game over flag
```

### Private Game State
```typescript
ship: Ship                  // Player ship
asteroids: Asteroid[]       // Active asteroids
bullets: Bullet[]           // Active bullets
particles: Particle[]       // Explosion particles
gameOver: boolean           // Internal game over flag
paused: boolean             // Pause state
lastShot: number            // Timestamp of last shot (for delay)
keys: { [key: string]: boolean }  // Keyboard state
```

---

## Rendering Pipeline

### Draw Order (back to front)
1. **Clear Canvas**: Fill entire canvas with black (`#000000`)
2. **Draw Particles**: 2×2px white squares with alpha fade
3. **Draw Asteroids**: Brown polygons with rotation
4. **Draw Bullets**: 2×2px white squares
5. **Draw Ship**: Green triangle (only if not game over)
   - Draw thrust flame first (if thrusting)
   - Draw ship body on top
6. **Draw UI**: Score, lives, level, game over/paused text

### Rendering Techniques

#### Ship Rendering (with rotation)
```typescript
ctx.save()
ctx.translate(ship.pos.x, ship.pos.y)
ctx.rotate(ship.angle)

// Thrust flame (if active)
if (ship.thrust):
  // Draw gradient orange-to-yellow triangle

// Ship triangle
ctx.beginPath()
ctx.moveTo(SHIP_SIZE, 0)           // Nose
ctx.lineTo(-SHIP_SIZE, -SHIP_SIZE/2)  // Bottom left
ctx.lineTo(-SHIP_SIZE, SHIP_SIZE/2)   // Bottom right
ctx.closePath()
ctx.fillStyle = '#00FF00'
ctx.fill()
ctx.strokeStyle = '#00AA00'
ctx.lineWidth = 2
ctx.stroke()

ctx.restore()
```

#### Asteroid Rendering (with rotation)
```typescript
ctx.save()
ctx.translate(asteroid.pos.x, asteroid.pos.y)
ctx.rotate(asteroid.angle)

ctx.beginPath()
for each point in asteroid.points:
  if first: ctx.moveTo(point.x, point.y)
  else: ctx.lineTo(point.x, point.y)
ctx.closePath()
ctx.fillStyle = '#8B4513'
ctx.fill()
ctx.strokeStyle = '#654321'
ctx.lineWidth = 2
ctx.stroke()

ctx.restore()
```

---

## Component Communication

### Output Events
```typescript
// SpaceRocksGameComponent
@Output() exitGame = new EventEmitter<void>()

// SpaceRocksHomeComponent
@Output() backToArcade = new EventEmitter<void>()
```

### Event Flow
```
User clicks "START GAME" in SpaceRocksHomeComponent
  → Sets showGame signal to true
  → Renders SpaceRocksGameComponent

User presses ESC in game or clicks "BACK" button
  → Emits exitGame event
  → SpaceRocksHomeComponent sets showGame to false
  → Returns to game menu

User clicks "← BACK TO ARCADE" in game menu
  → Emits backToArcade event
  → HomeComponent sets selectedGame to null
  → Returns to arcade menu
```

---

## Lifecycle Management

### Component Initialization (ngOnInit)
1. Initialize canvas and get 2D context
2. Resize canvas to full window
3. Initialize Web Audio API context
4. Initialize game state:
   - Create ship at center
   - Clear all arrays
   - Reset score, lives, level
   - Create 4 large asteroids
5. Setup event listeners (keydown, keyup, resize)
6. Start game loop with `requestAnimationFrame`

### Component Cleanup (ngOnDestroy)
1. Cancel animation frame
2. Remove keyboard event listeners
3. Remove window resize listener
4. Close Web Audio API context

### Window Resize Handling
```typescript
handleResize():
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
```

---

## Data Interfaces

```typescript
interface Vector {
  x: number
  y: number
}

interface Ship {
  pos: Vector
  vel: Vector
  angle: number
  thrust: boolean
  radius: number
}

interface Asteroid {
  pos: Vector
  vel: Vector
  angle: number
  rotationSpeed: number
  radius: number
  size: 'large' | 'medium' | 'small'
  points: Vector[]
}

interface Bullet {
  pos: Vector
  vel: Vector
  life: number
}

interface Particle {
  pos: Vector
  vel: Vector
  life: number
  maxLife: number
}
```

---

## Global Styles (styles.css)

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  background: #000;
  font-family: 'Courier New', monospace;
}
```

---

## Angular Configuration

### App Config (app.config.ts)
```typescript
export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection({ eventCoalescing: true })]
}
```

### Routes (app.routes.ts)
```typescript
export const routes: Routes = []  // No routing needed
```

### Root Component (app.ts)
```typescript
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HomeComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {}
```

### Root Template (app.html)
```html
<app-home></app-home>
```

### Root Styles (app.css)
```css
:host {
  display: block;
  width: 100%;
  height: 100%;
}
```

---

## Build Configuration (angular.json)

### Key Settings
- **Output Path**: `dist/space-rocks/browser`
- **Index**: `src/index.html`
- **Main**: `src/main.ts`
- **Styles**: `["src/styles.css"]`
- **Browser Target**: ES2022
- **Bundle Budgets**:
  - Initial: 500 kB warning, 1 MB error
  - Any: 500 kB warning, 1 MB error

### Development Server
- **Default Port**: 4200
- **Build Optimizer**: Disabled in dev mode

---

## Deployment to GitHub Pages

### Build Command
```bash
ng build --configuration production
```

### GitHub Pages Setup
1. Build creates output in `dist/space-rocks/browser/`
2. Deploy this folder to GitHub Pages
3. Use GitHub Actions or manual deployment
4. Set base href: `ng build --base-href="/space-rocks/"`

### GitHub Actions Workflow (Optional)
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build -- --base-href="/space-rocks/"
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist/space-rocks/browser
```

---

## Installation & Development

### Initial Setup
```bash
# Install Angular CLI globally
npm install -g @angular/cli@21.0.0

# Create new Angular project
ng new space-rocks --routing=false --style=css --ssr=false

# Navigate to project
cd space-rocks

# IMPORTANT: Install zone.js explicitly
npm install zone.js

# Install all dependencies
npm install
```

### Development Commands
```bash
# Start development server
npm start
# or
ng serve

# Build for production
npm run build
# or
ng build

# Run tests
npm test
# or
ng test

# Watch mode (rebuild on changes)
npm run watch
```

### Development Server
- Runs on `http://localhost:4200`
- Live reload enabled
- Source maps available

---

## Code Quality Configuration

### Prettier Settings (package.json)
```json
"prettier": {
  "printWidth": 100,
  "singleQuote": true,
  "overrides": [
    {
      "files": "*.html",
      "options": {
        "parser": "angular"
      }
    }
  ]
}
```

---

## Implementation Checklist

### Phase 1: Project Setup
- [ ] Create Angular 21 project
- [ ] Install zone.js (`npm install zone.js`)
- [ ] Configure TypeScript 5.9.2
- [ ] Setup global styles (black background, Courier New font)
- [ ] Configure Prettier

### Phase 2: Component Structure
- [ ] Create HomeComponent (arcade menu)
- [ ] Create SpaceRocksHomeComponent (game menu)
- [ ] Create SpaceRocksGameComponent (game engine)
- [ ] Setup component hierarchy and routing

### Phase 3: Arcade Menu (HomeComponent)
- [ ] Create magenta "ARCADE GAMES" title with glow animation
- [ ] Create cyan game button with rock emoji
- [ ] Add "SELECT A GAME TO START" footer with blink animation
- [ ] Implement game selection signal

### Phase 4: Game Menu (SpaceRocksHomeComponent)
- [ ] Create green "SPACE ROCKS" title with glow
- [ ] Add brown subtitle "Classic Arcade Game"
- [ ] Create green "START GAME" button
- [ ] Build controls info box with all keyboard mappings
- [ ] Add back button to arcade menu
- [ ] Implement showGame signal toggle

### Phase 5: Game Canvas Setup
- [ ] Create full-screen canvas (100vw × 100vh)
- [ ] Initialize 2D rendering context
- [ ] Setup window resize handler
- [ ] Add crosshair cursor
- [ ] Create back button overlay

### Phase 6: Game Engine - Initialization
- [ ] Define all TypeScript interfaces (Vector, Ship, Asteroid, Bullet, Particle)
- [ ] Initialize ship at canvas center
- [ ] Create signals for score, lives, level, gameOverState
- [ ] Setup keyboard input tracking (keys object)
- [ ] Implement game state reset function

### Phase 7: Game Engine - Physics
- [ ] Implement ship rotation (left/right keys)
- [ ] Implement thrust acceleration
- [ ] Apply friction to all moving objects
- [ ] Implement screen wrapping for all objects
- [ ] Update bullets with lifetime tracking

### Phase 8: Game Engine - Asteroids
- [ ] Create asteroid generation function with 3 sizes
- [ ] Generate random polygon shapes (8 points)
- [ ] Implement asteroid movement and rotation
- [ ] Implement asteroid splitting logic (large→medium→small)
- [ ] Ensure asteroids spawn away from ship (150px minimum)

### Phase 9: Game Engine - Collision Detection
- [ ] Implement circle-based collision function
- [ ] Check bullet-asteroid collisions
- [ ] Check ship-asteroid collisions
- [ ] Handle asteroid destruction and scoring
- [ ] Handle ship destruction and respawn

### Phase 10: Game Engine - Shooting
- [ ] Implement shoot function with 250ms delay
- [ ] Create bullets at ship nose with correct velocity
- [ ] Track bullet lifetime (60 frames)
- [ ] Remove expired bullets

### Phase 11: Game Engine - Particles
- [ ] Create explosion function with radial particle distribution
- [ ] Implement particle movement with drag (0.98)
- [ ] Render particles with alpha fade
- [ ] Remove expired particles

### Phase 12: Rendering - Ship
- [ ] Draw green triangle ship body
- [ ] Add dark green outline
- [ ] Draw orange-to-yellow thrust flame gradient
- [ ] Apply rotation transform

### Phase 13: Rendering - Asteroids
- [ ] Draw brown polygon using random points
- [ ] Add dark brown outline
- [ ] Apply rotation transform
- [ ] Render all three sizes correctly

### Phase 14: Rendering - UI
- [ ] Draw score, lives, level in top-left (white text)
- [ ] Draw "GAME OVER" screen with restart prompt
- [ ] Draw "PAUSED" screen with resume prompt
- [ ] Use Courier New font at correct sizes

### Phase 15: Game Logic
- [ ] Implement pause functionality (P key)
- [ ] Implement restart functionality (R key when game over)
- [ ] Implement level progression (spawn more asteroids)
- [ ] Implement lives system (3 lives, respawn at center)
- [ ] Implement game over condition

### Phase 16: Web Audio API - Shoot Sound
- [ ] Initialize AudioContext
- [ ] Create oscillator with 800Hz→100Hz ramp
- [ ] Apply gain envelope (0.3→0.01)
- [ ] Duration: 0.1 seconds

### Phase 17: Web Audio API - Explosion Sound
- [ ] Create sawtooth oscillator with 200Hz→50Hz ramp
- [ ] Apply gain envelope (0.5→0.01)
- [ ] Duration: 0.3 seconds

### Phase 18: Web Audio API - Thrust Sound
- [ ] Create sawtooth oscillator at constant 100Hz
- [ ] Implement throttling (only play if not already playing)
- [ ] Stop after 100ms timeout
- [ ] Gain: 0.1 constant

### Phase 19: Event Handling
- [ ] Setup keydown/keyup listeners
- [ ] Implement window resize listener
- [ ] Setup component cleanup (ngOnDestroy)
- [ ] Implement exit/back navigation events

### Phase 20: Styling - Arcade Menu
- [ ] Black background with centered flex layout
- [ ] Magenta title with arcadeGlow animation
- [ ] Cyan button with gradient and hover effects
- [ ] Footer with blink animation

### Phase 21: Styling - Game Menu
- [ ] Black background with fadeIn animation
- [ ] Green title with glow animation
- [ ] Brown subtitle
- [ ] Green start button with hover/active states
- [ ] Controls info box with green border and semi-transparent background
- [ ] Key boxes with dark gray background and green text

### Phase 22: Styling - Game Canvas
- [ ] Full-screen black canvas
- [ ] Crosshair cursor
- [ ] Back button in top-right (green gradient)
- [ ] Instructions box in bottom-right (optional)

### Phase 23: Testing
- [ ] Test ship controls (rotation, thrust, shooting)
- [ ] Test asteroid spawning and movement
- [ ] Test collision detection (bullets, ship)
- [ ] Test asteroid splitting logic
- [ ] Test scoring system
- [ ] Test lives and game over
- [ ] Test level progression
- [ ] Test pause functionality
- [ ] Test sound effects
- [ ] Test navigation (arcade→menu→game→back)
- [ ] Test window resize handling

### Phase 24: Deployment
- [ ] Build production bundle
- [ ] Configure base href for GitHub Pages
- [ ] Setup GitHub Pages deployment
- [ ] Test deployed version
- [ ] Verify all assets load correctly

---

## Testing Scenarios

### Gameplay Testing
1. **Ship Movement**: Arrow keys and WASD should rotate and thrust
2. **Shooting**: Space should fire bullets with 250ms delay
3. **Collisions**: Bullets should destroy asteroids; asteroids should destroy ship
4. **Splitting**: Large→2 medium, medium→2 small, small→destroyed
5. **Wrapping**: All objects should wrap around screen edges
6. **Level Progression**: Destroying all asteroids starts next level with more asteroids

### UI Testing
1. **Arcade Menu**: Button should navigate to game menu
2. **Game Menu**: Start button launches game; back button returns to arcade
3. **Game Canvas**: Back button exits to menu; ESC key exits to menu
4. **Score Display**: Score updates when asteroids destroyed
5. **Lives Display**: Lives decrease when ship hit
6. **Level Display**: Level increments when all asteroids cleared

### Audio Testing
1. **Shoot Sound**: Plays when space pressed (with 250ms delay)
2. **Explosion Sound**: Plays when asteroid or ship destroyed
3. **Thrust Sound**: Plays when thrust active (throttled to prevent overlap)

### State Testing
1. **Pause**: P key pauses/resumes game
2. **Game Over**: Appears when lives reach 0; R restarts
3. **Respawn**: Ship respawns at center after death (if lives remain)

---

## Common Pitfalls & Solutions

### Problem: Asteroids spawn too close to ship
**Solution**: Ensure minimum spawn distance of 150px from ship center

### Problem: Bullets fire too rapidly
**Solution**: Implement 250ms shot delay using timestamp tracking

### Problem: Ship moves too fast
**Solution**: Apply 0.98 friction multiplier every frame

### Problem: Collision detection fails
**Solution**: Verify circle radius values (bullet:2, ship:15, asteroids:15-40)

### Problem: Sound effects don't play
**Solution**: Initialize AudioContext on user interaction (first click/keypress)

### Problem: Canvas doesn't resize
**Solution**: Attach resize listener to window and update canvas dimensions

### Problem: Game runs at inconsistent speed
**Solution**: Use requestAnimationFrame for consistent 60 FPS

### Problem: Particles don't fade
**Solution**: Calculate alpha as `particle.life / particle.maxLife`

### Problem: Thrust flame appears in front of ship
**Solution**: Draw thrust flame before drawing ship body

### Problem: Asteroids look circular
**Solution**: Use random variation (0.7-1.0) when generating polygon points

---

## Performance Considerations

### Optimization Techniques
1. **Object Pooling**: Reuse bullet/particle objects instead of creating new ones
2. **Canvas Optimization**: Clear only dirty regions instead of entire canvas
3. **Collision Optimization**: Use spatial partitioning for large asteroid counts
4. **Audio Pooling**: Reuse oscillator nodes when possible

### Current Performance Targets
- **Frame Rate**: Steady 60 FPS on modern browsers
- **Max Objects**: 50+ asteroids, 10+ bullets, 50+ particles simultaneously
- **Bundle Size**: Under 500 kB (initial)
- **Load Time**: Under 2 seconds on fast connection

---

## Browser Compatibility

### Supported Browsers
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Required APIs
- Canvas 2D rendering context
- Web Audio API
- requestAnimationFrame
- ES2022 features

---

## Accessibility Notes

### Current Limitations
- Game requires keyboard input (not accessible via screen reader)
- Visual-only feedback (no audio cues for UI)
- Fast-paced gameplay may be challenging for some users

### Future Enhancements (Optional)
- Add high contrast mode
- Add screen reader announcements for score/lives changes
- Add keyboard navigation for menus
- Add difficulty settings (slower asteroids)

---

## Final Notes

### Key Features Summary
✅ Classic Asteroids gameplay with physics-based movement
✅ Retro arcade aesthetic with neon colors and glow effects
✅ Progressive difficulty (increasing asteroids per level)
✅ Web Audio API synthesized sound effects
✅ Full-screen canvas rendering at 60 FPS
✅ Responsive design (adapts to window resize)
✅ Angular 21 with standalone components
✅ TypeScript 5.9.2 with full type safety
✅ Deployed to GitHub Pages

### Development Approach
- Start with component structure and navigation flow
- Build UI components with full styling before adding game logic
- Implement game engine incrementally (physics → rendering → collision)
- Add sound effects last (after core gameplay is solid)
- Test frequently at each phase

### Success Criteria
- Game is playable and fun
- Maintains 60 FPS during gameplay
- Visual style matches retro arcade aesthetic exactly
- All colors match the specified palette
- Sound effects are satisfying and responsive
- Navigation flows smoothly between screens
- Successfully deploys to GitHub Pages

---

## Version Information
- **Created**: December 2025
- **Angular Version**: 21.0.0
- **TypeScript Version**: 5.9.2
- **Target Framework**: Vite-based Angular build system
- **Deployment Target**: GitHub Pages

---

**This prompt contains all information necessary to recreate the Space Rocks game exactly as implemented. Follow the checklist sequentially for best results.**
