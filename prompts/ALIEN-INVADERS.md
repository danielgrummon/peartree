# Comprehensive Prompt: Create an Alien Invaders Angular Application

## Project Overview
Create a complete Angular 21 application that recreates the classic Atari 2600 Space Invaders game with retro arcade styling. The application should include an arcade menu system and a fully functional Space Invaders clone with authentic retro aesthetics.

## Technical Setup

### Angular Installation
1. Create a new Angular 21 project using standalone components
2. Run `npm install zone.js` as part of the installation
3. Configure for GitHub Pages deployment

### Project Configuration

**package.json dependencies:**
```json
{
  "name": "alien-invaders",
  "version": "0.0.0",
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
  }
}
```

**angular.json polyfills:**
```json
"polyfills": ["zone.js"]
```

## Color Scheme (MUST MAINTAIN EXACTLY)
- Background: `#000000` (pure black)
- Player (tank): `#00FF00` (bright green)
- Octopus invaders (bottom rows): `#FFFFFF` (white)
- Crab invaders (middle rows): `#00FF00` (bright green)
- Squid invaders (top row): `#FF00FF` (magenta)
- Mother ship: `#FF0000` (red)
- Bullets: `#FFFFFF` (white)
- Barriers: `rgba(0, 255, 0, alpha)` (green with fading alpha based on health)
- UI text/buttons: `#00FF00` (bright green) with glowing effects
- Arcade menu title: `#FF00FF` (magenta)
- Arcade menu buttons: `#00FFFF` (cyan)

## Global Styles (src/styles.css)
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

## Application Structure

### 1. Root Component (app.ts, app.html, app.css)

**app.ts:**
- Standalone component
- Imports HomeComponent
- Simple selector: `app-root`

**app.html:**
```html
<app-home></app-home>
```

**app.css:**
```css
:host {
    display: block;
    width: 100%;
    height: 100%;
}
```

### 2. Home Component (Main Arcade Menu)

**Features:**
- Black background with retro arcade styling
- Large magenta glowing title: "ARCADE GAMES"
- Cyan gradient button with alien emoji (👾) for "ALIEN INVADERS"
- Glowing text effects with CSS animations
- Blinking "SELECT A GAME TO START" footer text

**Key Styling:**
- Title: 48px, magenta (#FF00FF), 8px letter spacing, animated glow effect
- Button: Cyan gradient (#00FFFF to #00CCCC), 3px border, hover scale effect
- Font: 'Courier New', monospace throughout

### 3. Invaders Home Component (Game Menu)

**Features:**
- "ALIEN INVADERS" title in bright green (#00FF00) with glow animation
- Large "START GAME" button (green gradient)
- Instructions section showing controls
- "BACK TO ARCADE" button (top left)
- "EXIT TO MENU" button appears when game is active (top right)

**Instructions Display:**
- Arrow keys to move
- SPACEBAR to shoot
- Destroy all aliens to advance

### 4. Alien Invaders Game Component (Main Game)

#### Layout
- Full-screen black canvas
- Left sidebar overlay with:
  - Score display (green label, white value with green glow)
  - Lives display
  - Level display
  - Pause/Resume/Restart buttons

#### Game Objects

**Player (Tank):**
- Color: Bright green (#00FF00)
- Atari-style tank shape with barrel, turret, and base
- Size: 52×32 pixels (scaled)
- Speed: 3 units
- Movement: Arrow keys or A/D keys
- Shooting: Spacebar (only 1 bullet on screen at a time)

**Invaders Grid:**
- 5 rows × 11 columns = 55 invaders
- Row 1: Squid type (magenta) - 40 points
- Rows 2-3: Crab type (green) - 20 points
- Rows 4-5: Octopus type (white) - 10 points
- Size: 36×24 pixels per invader (scaled 1.5x)
- Two-frame animation (alternating leg positions)
- Movement: Synchronized horizontal stepping with downward drops at edges
- Sound: Alternating bass tones (55Hz and 45Hz) on movement
- Speed increases as invaders are destroyed and with each level

**Mother Ship:**
- Color: Red (#FF0000)
- UFO shape
- Size: 48×24 pixels (scaled)
- Spawns randomly every ~15 seconds
- Moves horizontally across top of screen
- Worth: 50, 100, 150, or 300 points (random)
- Continuous sine wave sound when active

**Barriers:**
- 4 destructible barriers
- Green color (#00FF00) with alpha based on health
- Each barrier: 24 segments (4 rows × 6 columns of 10×10 blocks)
- Health: 3 hits per segment
- Positioned between player and invaders
- Boundaries define invader movement limits (160px margins from edges)

**Bullets:**
- White (#FFFFFF)
- Player bullets: 2×8 pixels, move upward at speed 6
- Invader bullets: 2×8 pixels, move downward at speed 3
- Shot from bottom-most invader in random columns

#### Game Mechanics

**Scoring:**
- Octopus: 10 points
- Crab: 20 points
- Squid: 40 points
- Mother ship: 50/100/150/300 points

**Lives:**
- Start with 3 lives
- Lose life when hit by invader bullet
- Game over when lives reach 0 or invaders reach player height

**Levels:**
- Clear all invaders to advance
- Speed increases each level
- Animation speed increases (faster stepping)
- Base speed: 12 units, animation: 1000ms
- Increases: +0.5 speed and -2ms animation per level
- Additional speed increase per destroyed invader within level

**Controls:**
- Arrow Left/A: Move left
- Arrow Right/D: Move right
- Spacebar: Shoot
- P: Pause/Unpause
- R: Restart (when game over)

**Audio (Web Audio API):**
- Player shoot: 440Hz square wave, 0.1s
- Invader killed: 100Hz square wave, 0.15s
- Explosion: 150Hz sawtooth, 0.2s
- Invader movement: Alternating 55Hz/45Hz square wave, 0.2s
- Mother ship: 100Hz sine wave, continuous while visible

#### Rendering
- Canvas-based with HTML5 Canvas API
- Pixel-art style rendering (image-rendering: pixelated)
- Responsive scaling based on container size (base: 800×600)
- All sprites drawn using fillRect() primitives
- Black background (#000000)
- Retro Atari 2600 aesthetic with simple geometric shapes

**Game Over Screen:**
- Red text: "GAME OVER"
- Display: "Press R to Restart"
- Font: Bold monospace, 48px (scaled)

**Pause Screen:**
- Yellow text: "PAUSED"
- Font: Bold monospace, 48px (scaled)

#### Technical Implementation

**Component Features:**
- OnInit: Initialize canvas, audio, game state
- OnDestroy: Clean up animation frame and audio context
- HostListener: Window resize, keyboard events
- Signals: score, lives, level, gameOver, paused

**Game Loop:**
- requestAnimationFrame-based
- Delta time calculation for consistent movement
- Separate update and render phases
- Collision detection using AABB

**Responsive Design:**
- Canvas fills container
- Scale factor calculated from 800×600 base
- All game objects scale proportionally
- Sidebar becomes horizontal on screens < 850px

## File Structure
```
src/
├── app/
│   ├── app.ts
│   ├── app.html
│   ├── app.css
│   ├── home/
│   │   ├── home.component.ts
│   │   ├── home.component.html
│   │   └── home.component.css
│   ├── invaders-home/
│   │   ├── invaders-home.component.ts
│   │   ├── invaders-home.component.html
│   │   └── invaders-home.component.css
│   └── alien-invaders/
│       ├── alien-invaders.component.ts
│       ├── alien-invaders.component.html
│       └── alien-invaders.component.css
├── index.html
└── styles.css
```

## Deployment
Configure for GitHub Pages deployment in angular.json with appropriate build settings.

## Critical Requirements
1. **MAINTAIN EXACT COLORS** - Do not deviate from the specified color scheme
2. Use Atari 2600 retro aesthetic throughout
3. Monospace font ('Courier New') everywhere
4. Glowing text effects on titles and scores
5. Pixel-perfect sprite rendering using fillRect()
6. Authentic game mechanics (single bullet, synchronized movement, speed increases)
7. Web Audio API for retro sound effects
8. Fully responsive design with scaling
9. Standalone Angular components (no modules)
10. All components self-contained with their own styles
