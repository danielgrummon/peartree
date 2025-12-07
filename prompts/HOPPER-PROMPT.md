# HOPPER - Frogger-Style Arcade Game Recreation Prompt

Create a complete Angular 21 application that implements a Frogger-inspired arcade game called "HOPPER". This application will be deployed on GitHub Pages.

## PROJECT SETUP

**Technology Stack:**
- Angular 21.0.0
- TypeScript 5.9.2
- Canvas-based game rendering
- Web Audio API for sound effects
- Standalone components architecture
- Zone.js 0.16.0 (required dependency - run `npm install zone.js`)

**Project Structure:**
```
hopper/
├── src/
│   ├── app/
│   │   ├── home/                    # Main menu/arcade selector
│   │   ├── hopper-home/             # Game start screen
│   │   ├── hopper/                  # Core game component
│   │   ├── app.ts
│   │   ├── app.html
│   │   ├── app.css
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── index.html
│   └── styles.css
├── angular.json
└── package.json
```

## VISUAL DESIGN & COLOR SCHEME

**Maintain Exact Color Palette:**
- Background: `#000000` (pure black)
- Water: `#0000AA` (deep blue)
- Grass/Safe zones: `#00AA00` (medium green), completed goals: `#00FF00` (bright green)
- Road: `#333333` (dark gray)
- Cars: `#FF0000` (red) and `#FFFF00` (yellow) alternating
- Logs: `#8B4513` (brown)
- Turtles: `#228B22` (forest green)
- Frog (player): `#00FF00` (bright green)
- Snakes: `#FF6600` (orange) body, `#CC3300` (darker red) head, `#FFFF00` (yellow) eyes
- Alligators: `#2D5016` (dark green) body, `#FFFF00` (yellow) eyes, `#FFFFFF` (white) teeth
- Female frog: `#FF69B4` (hot pink) body, `#FFB6C1` (light pink) accent, `#FF0000` (red) bow
- UI text: `#FFFFFF` (white)
- Menu titles: `#ff00ff` (magenta) with cyan `#00ffff` accents

**Visual Style:**
- Retro Atari 2600 aesthetic with pixelated rendering
- Canvas rendering with `image-rendering: pixelated; image-rendering: crisp-edges;`
- Glowing text effects using text-shadow
- Box shadows with neon glow (green and cyan)
- Monospace font: 'Courier New'
- Clean, blocky sprites

## GAME SPECIFICATIONS

**Canvas Dimensions:**
- Width: 896px (28 cells × 32px)
- Height: 512px (16 cells × 32px)
- Cell size: 32px grid
- Frog size: 24px × 24px
- Responsive scaling to fit viewport while maintaining aspect ratio

**Game Layout (from top to bottom):**
1. Row 0-1: Goal area (green background with 5 goal slots)
2. Rows 2-6: Water section (blue background)
   - Row 2: Moving logs (3 logs, 128px wide, speed 1.5)
   - Row 3: Moving logs (3 logs, 160px wide, speed -2)
   - Row 4: Turtles (4 groups, 72px wide, speed -1)
   - Row 5: Moving logs (4 logs, 96px wide, speed 2.5)
   - Row 6: Turtles (4 groups, 80px wide, speed 1.8)
3. Row 7: Safe grass median
4. Rows 8-12: Road section (gray background)
   - Row 8: Cars (4 cars, 48px wide, speed 2)
   - Row 9: Cars (4 cars, 40px wide, speed -1.5)
   - Row 10: Cars (3 cars, 56px wide, speed 3)
   - Row 11: Cars (4 cars, 40px wide, speed -2.5)
   - Row 12: Cars (4 cars, 48px wide, speed 1.5)
5. Row 13: Safe grass (starting area)
6. Row 14: Player spawn location

**Game Mechanics:**

*Core Gameplay:*
- Player controls a frog using arrow keys or WASD
- Objective: Navigate to all 5 goal slots at the top
- 3 lives to start
- Score tracking with points for forward movement and goal completion
- Progressive difficulty across multiple levels

*Movement:*
- Grid-based movement (32px per step)
- Moving up awards 10 points
- Play hop sound effect on each move
- Movement constrained to canvas boundaries

*Collision Detection:*
- Cars in road section: collision causes death
- Water section: must ride on logs/turtles or die (falling in water)
- Snakes on logs: collision causes death
- Alligators in goals: collision causes death
- Goal slots: must land in valid empty goal zone

*Level Progression:*
- Complete all 5 goals to advance to next level
- Speed multiplier increases: `0.3 + (level - 1) * 0.15`
- Level 2+: Snakes appear on logs
- Level 3+: Alligators appear in goal zones
- Level 4+: More alligators
- Level 6+: Maximum difficulty

*Special Features:*
- **Snakes:** Move back and forth on specific logs (appears level 2+)
  - Track position relative to log
  - Orange/red body with yellow eyes
  - Deadly to touch

- **Alligators:** Appear/disappear in goal zones (level 3+)
  - Active/inactive cycles (120 frames active, 180 frames inactive)
  - Block goal entry when active

- **Female Frog:** Bonus target (30% spawn chance level 2+)
  - Pink frog with red bow appears in random empty goal
  - Worth 500 bonus points
  - Limited time (600 frames)
  - Flashing yellow warning when time running low (< 180 frames)

*Scoring:*
- Forward movement: 10 points per step
- Goal completion: 100 points
- Female frog bonus: 500 points

*Controls:*
- Arrow keys or WASD: Move frog
- Enter: Restart game (when game over/won)
- N: Skip to next level (cheat/testing)

## AUDIO SYSTEM

Implement Web Audio API synthesized sound effects:

- **Hop sound:** 200Hz square wave, 0.1s duration
- **Goal sound:** 600Hz then 800Hz (0.2s each with 100ms gap)
- **Death sound:** 100Hz then 80Hz sawtooth (0.3s each with 150ms gap)
- **Level up sound:** 400Hz, 500Hz, 600Hz, 800Hz cascade (0.15s, 0.15s, 0.15s, 0.3s)
- **Bonus sound:** 800Hz, 1000Hz, 1200Hz, 1500Hz cascade
- **Game over sound:** 300Hz, 250Hz, 200Hz, 150Hz descending sawtooth
- Volume: 0.3 with exponential decay

## COMPONENT ARCHITECTURE

**1. HomeComponent** (Main Menu/Arcade Selection)
- Display "ARCADE GAMES" title with magenta glow animation
- Game selection button with frog emoji and "HOPPER" label
- Cyan gradient buttons with hover effects
- "SELECT A GAME TO START" blinking footer text
- Navigation to HopperHomeComponent on selection

**2. HopperHomeComponent** (Game Start Screen)
- "HOPPER" title with bright green glow and pulsing animation
- "A CLASSIC ARCADE ADVENTURE" subtitle
- Large "START GAME" button (green with glow effects)
- Instructions section:
  - "↑ ↓ ← → or WASD to move"
  - "Get to all 5 goals at the top!"
  - "Avoid cars, snakes, and alligators"
  - "Ride logs and turtles across the water"
  - "Catch the pink frog for bonus points!"
- "BACK TO ARCADE" button (top-left)
- "EXIT TO MENU" button (top-right, only visible during gameplay)

**3. HopperComponent** (Core Game)
- Canvas-based game rendering at 896×512
- Game loop using requestAnimationFrame
- HostListener for keyboard input and window resize
- ViewChild reference to canvas element
- Responsive scaling while maintaining aspect ratio
- Game state management (score, lives, level, goals array)
- Obstacle arrays (cars, logs, turtles, snakes, alligators, femaleFrog)

## STYLING REQUIREMENTS

**Global Styles (styles.css):**
```css
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 100%; height: 100%; overflow: hidden; }
body { background: #000; font-family: 'Courier New', monospace; }
```

**Animation Effects:**
- Pulsing/glowing text with keyframe animations
- Blinking text for prompts (opacity 1 to 0.3)
- Hover scale transforms (1.05-1.1x)
- Active button press (0.95-0.98x scale)
- Smooth transitions (0.3s ease)

**Responsive Design:**
- Canvas scales to fit viewport maintaining aspect ratio
- Clamp font sizes for different screen sizes
- Fixed positioning for full-screen game container
- Centered content with flexbox

## RENDERING DETAILS

**Draw Order (back to front):**
1. Black background fill
2. Blue water rectangles (rows 2-6)
3. Green grass strips (rows 7, 13, 0-1)
4. Gray road rectangles (rows 8-12)
5. Goal slots (5 slots with special states)
6. Logs (brown rectangles)
7. Turtles (green rectangles)
8. Snakes (orange body + red head + yellow eyes)
9. Cars (alternating red/yellow rectangles)
10. Frog player (green rectangle)
11. UI text (white, 16px monospace): "SCORE:", "LIVES:", "LEVEL:"
12. Game over/win overlay (semi-transparent black + red/green text)

**Goal Rendering States:**
- Empty: dark green `#006600`
- Completed: bright green `#00FF00`
- Alligator active: green background with detailed alligator sprite
- Female frog: pink background with detailed female frog sprite + flashing yellow border when expiring

## GITHUB PAGES DEPLOYMENT

**Configuration:**
- Set base href in index.html: `<base href="/">`
- Configure angular.json for production build with output hashing
- Build command: `ng build --configuration production`
- Deploy dist folder to GitHub Pages

**Package.json scripts:**
```json
"scripts": {
  "ng": "ng",
  "start": "ng serve",
  "build": "ng build",
  "watch": "ng build --watch --configuration development",
  "test": "ng test"
}
```

## IMPLEMENTATION NOTES

1. Use standalone components (no NgModule)
2. Angular signals for state management
3. CommonModule imports for structural directives
4. HostListener decorators for keyboard/window events
5. ViewChild for canvas reference
6. OnInit for game initialization
7. OnDestroy for cleanup (cancel animation frame, close audio context)
8. TypeScript interfaces for game objects (GameObject, Snake, Alligator, FemaleFrog)
9. Canvas 2D rendering context
10. Collision detection using bounding box overlap
11. Wrap-around obstacle movement at canvas edges

## TESTING & VALIDATION

- Ensure all obstacles move at correct speeds
- Verify collision detection accuracy
- Test level progression and difficulty scaling
- Validate goal completion logic
- Test responsive canvas scaling
- Verify all sound effects trigger correctly
- Check keyboard controls (both arrow keys and WASD)
- Test game over and restart functionality

## DELIVERABLES

A complete, playable Frogger-style game that:
- Matches the exact color scheme and retro aesthetic
- Implements all game mechanics faithfully
- Scales responsively across devices
- Includes all sound effects
- Supports progressive difficulty
- Deploys successfully to GitHub Pages
- Maintains the classic arcade feel with modern Angular architecture
