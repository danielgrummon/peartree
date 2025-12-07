# Detailed Prompt: Create Super Bustout Angular Game

Create a complete Angular 21 application that implements a "Super Bustout" game (inspired by Atari 2600 Super Breakout). This is a single-page application that will be deployed on GitHub Pages.

## Project Setup

1. **Initialize Angular Project:**
   - Use Angular CLI version 21.0.0 or higher
   - Project name: `bustout-game`
   - Use standalone components (no NgModules)
   - Package manager: npm 10.8.2 or higher

2. **Dependencies (package.json):**
   ```json
   {
     "dependencies": {
       "@angular/common": "^21.0.0",
       "@angular/compiler": "^21.0.0",
       "@angular/core": "^21.0.0",
       "@angular/forms": "^21.0.0",
       "@angular/platform-browser": "^21.0.0",
       "@angular/router": "^21.0.0",
       "rxjs": "~7.8.0",
       "tslib": "^2.3.0",
       "zone.js": "^0.16.0"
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

3. **IMPORTANT: Run `npm install zone.js` explicitly as part of setup**

## Color Palette (Atari 2600 Style)

Use this exact color palette throughout the application:
- Red: `#D85050`
- Light Red: `#E06060`
- Orange: `#E88038`
- Yellow-Orange: `#F0A848`
- Yellow-Green: `#A8C030`
- Green: `#58B850`
- Blue: `#40A0D0`
- Light Blue: `#8888D8`
- Black Background: `#000000`
- White Text/Elements: `#FFFFFF`

## Global Styles (src/styles.css)

```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

html,
body {
    width: 100%;
    height: 100%;
    overflow: hidden;
}

body {
    background: #000;
    font-family: 'Courier New', monospace;
}
```

## Component Structure

### 1. Root Component (app.ts)
- Standalone component
- Import and use `HomeComponent`
- Minimal template and styles

### 2. Home Component (home/home.component.ts)
- Wrapper component that shows the `BustoutHomeComponent`
- Manages the arcade selection state

### 3. Bustout Home Component (bustout-home/bustout-home.component.ts)

**Functionality:**
- Welcome screen with game title and instructions
- START GAME button to launch game
- BACK TO ARCADE button (top-left) to return to main menu
- Toggle between home screen and game screen
- When game is active, show EXIT TO MENU button (positioned at top-left, after back button)

**Template Structure:**
- Conditional rendering: show home screen OR game screen
- Home screen includes:
  - "SUPER BUSTOUT" title with gradient color effect
  - "Classic Arcade Action" subtitle
  - Large START GAME button
  - HOW TO PLAY instructions section
  - Game info (Lives: 5, Starting Level: 1)
- Game screen includes:
  - Full-screen game canvas
  - EXIT TO MENU button overlay

**Styling:**
- Black background (#000)
- Monospace font ('Courier New')
- Title: 4rem, gradient using all brick colors, pulsing animation
- START GAME button: Red (#D85050), white border, hover effects with scale and glow
- Instructions: Arrow bullet points, keyboard keys styled as inline blocks
- Responsive design for mobile devices

### 4. Bustout Game Component (bustout-game/bustout-game.component.ts)

**Game Configuration:**
- Canvas: Full window size, black background
- Lives: 5 starting lives
- Level: Starts at level 1
- Paddle: 80px width, 12px height, white color, positioned 20px from bottom
- Ball: 6px radius, white color, speed 4px/frame
- Bricks: 8 rows × 14 columns with 4px padding

**Brick Layout:**
- Calculate brick width dynamically based on canvas width
- 8 rows of bricks, each row a different color from the palette
- Points awarded: (8 - rowIndex) × 10 (top row = 80 points, bottom row = 10 points)
- Top offset: 60px
- Left offset: 4px

**Game Mechanics:**

1. **Paddle Control:**
   - Arrow keys (Left/Right) or A/D keys
   - Mouse movement (paddle follows cursor horizontally)
   - Paddle speed: 8px/frame
   - Constrained to canvas boundaries

2. **Ball Physics:**
   - Bounces off left/right walls
   - Bounces off top wall
   - Bounces off paddle with spin effect (hit position affects horizontal velocity)
   - When ball hits brick: reverse Y direction, deactivate brick, add points
   - Ball falls off bottom: lose a life, respawn ball

3. **Collision Detection:**
   - Wall collision: Ball radius + canvas boundaries
   - Paddle collision: Ball within paddle X bounds and near paddle Y position
   - Brick collision: AABB (Axis-Aligned Bounding Box) detection
   - Paddle spin mechanic: Ball's dx adjusted based on hit position (0.5 = center)

4. **Game States:**
   - **Initial State:** Title screen with "SUPER BUSTOUT", instructions
   - **Playing:** Ball(s) in motion, paddle active
   - **Life Lost:** Ball respawns at center-bottom
   - **Level Complete:** All bricks destroyed, advance level, speed increases by 0.5
   - **Game Over:** All lives lost, show final score and restart option

5. **Progressive Difficulty:**
   - Each level increases ball speed by 0.5
   - Brick layout regenerates each level
   - Score and level persist through levels

**Audio System (Web Audio API):**

Create retro-style sound effects using oscillators:

1. **Paddle Hit:** 220Hz square wave, 0.1s duration, volume 0.3
2. **Brick Hit:** (300 + points × 2)Hz square wave, 0.15s duration, volume 0.2
3. **Wall Hit:** 150Hz square wave, 0.08s duration, volume 0.15
4. **Lose Life:** 200Hz sawtooth, exponential ramp down to 50Hz over 0.5s
5. **Game Over:** Descending tones [300, 250, 200, 150]Hz at 0.15s intervals
6. **Level Up:** Ascending tones [300, 400, 500, 600]Hz at 0.1s intervals

**Controls:**
- SPACE: Start game / Launch ball
- Arrow Keys / A,D: Move paddle
- Mouse: Move paddle
- R: Restart game (when game over)

**Visual Elements:**
- Score display (top-left)
- Lives display (top-right)
- Level display (top-center)
- All use white color, bold 24px Courier New font
- Bricks have white outline (1px stroke) for 3D effect
- Cursor hidden during gameplay

**Component Styling:**
- `:host` element: `position: fixed`, full viewport, no overflow
- Canvas: Full screen, black background, cursor hidden
- Game container: Flexbox centered layout

**TypeScript Interfaces:**
```typescript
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
```

**Lifecycle Hooks:**
- `OnInit`: Initialize canvas and audio context
- `OnDestroy`: Cancel animation frame
- `HostListener`: Window keyboard events, mouse move, window resize

**Game Loop:**
- Use `requestAnimationFrame` for smooth 60fps rendering
- Update phase: Move paddle, update ball positions, check collisions, update game state
- Draw phase: Clear canvas, draw bricks, draw paddle, draw balls, draw UI

## Angular Configuration (angular.json)

- Project name: `bustout-game`
- Main entry: `src/main.ts`
- Polyfills: Include `zone.js` in array format
- Assets: `{ "glob": "**/*", "input": "public" }`
- Styles: `["src/styles.css"]`
- Production budgets: 500kB warning, 1MB error for initial bundle
- Output hashing: `all` for production

## GitHub Pages Deployment

1. **Build Command:**
   ```bash
   ng build --configuration production --base-href=/bustout-game/
   ```

2. **Output:** `dist/bustout-game/browser/`

3. **GitHub Pages Setup:**
   - Deploy from `gh-pages` branch OR
   - Deploy from `main` branch `/docs` folder (copy build output to docs/)
   - Repository name should match base-href

4. **Add 404.html:** Copy of index.html for client-side routing support

## File Structure

```
bustout-game/
├── src/
│   ├── app/
│   │   ├── bustout-game/
│   │   │   ├── bustout-game.component.ts
│   │   │   ├── bustout-game.component.html
│   │   │   └── bustout-game.component.css
│   │   ├── bustout-home/
│   │   │   ├── bustout-home.component.ts
│   │   │   ├── bustout-home.component.html
│   │   │   └── bustout-home.component.css
│   │   ├── home/
│   │   │   ├── home.component.ts
│   │   │   ├── home.component.html
│   │   │   └── home.component.css
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.css
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── index.html
│   ├── styles.css
│   └── main.ts
├── angular.json
├── package.json
├── tsconfig.json
├── tsconfig.app.json
└── README.md
```

## Key Implementation Details

1. **Canvas Initialization:** Must happen in `setTimeout(() => this.initCanvas(), 0)` to ensure DOM is ready
2. **Audio Context:** Initialize in `ngOnInit`, resume on first user interaction (browser requirement)
3. **Signals:** Use Angular signals for reactive state (gameStarted, gameOver, score, lives, level)
4. **Dynamic Sizing:** Canvas and brick widths recalculate on window resize
5. **Array Management:** Remove balls from array when they fall off screen (splice from end)
6. **Performance:** Single `requestAnimationFrame` loop, cancel on destroy
7. **Standalone Components:** All components use `standalone: true`, imports declared in component metadata

## Testing the Game

1. Start screen should show title and instructions
2. Press SPACE to begin - ball launches
3. Paddle follows mouse or keyboard
4. Ball bounces with physics
5. Bricks break and award points
6. Clear all bricks to advance level (speed increases)
7. Lose all 5 lives triggers game over
8. Press R to restart

## Important Notes

- **Cursor:** Hidden during gameplay (`cursor: none` on canvas)
- **Sound:** All sounds generated programmatically (no audio files)
- **Responsive:** Game adapts to window size, mobile-friendly home screen
- **Browser Compatibility:** Requires Web Audio API support
- **Performance:** Smooth 60fps with requestAnimationFrame
- **State Management:** Angular signals for reactive UI updates

This game should capture the classic Atari 2600 aesthetic with modern Angular best practices and smooth gameplay mechanics.
