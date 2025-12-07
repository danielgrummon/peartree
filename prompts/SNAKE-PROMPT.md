## Prompt: Create an Angular Snake Game Application with Arcade Menu

Create a modern Angular 21 standalone component application featuring a classic Snake game with neon-themed styling and an arcade-style menu system. The application should be deployable to GitHub Pages.

### Project Setup

1. **Initialize Angular project** with the following specifications:
   - Angular version: 21.0.0
   - Use standalone components throughout (no modules)
   - TypeScript version: 5.9.2
   - Project name: "snake"
   - Enable vitest for testing
   - Package manager: npm 10.8.2

2. **Install required dependencies:**
   ```bash
   npm install zone.js@^0.16.0 rxjs@~7.8.0 tslib@^2.3.0
   npm install --save-dev @angular/build@^21.0.0 @angular/cli@^21.0.0 @angular/compiler-cli@^21.0.0 typescript@~5.9.2 vitest@^4.0.8 jsdom@^27.1.0
   ```

3. **Configure Prettier** in package.json:
   - Print width: 100
   - Single quotes: true
   - Angular parser for HTML files

### Application Structure

Create four main components:

#### 1. App Component (src/app/app.ts)
- Standalone root component
- Selector: `app-root`
- Simply imports and displays the HomeComponent
- Minimal styling with full width/height host

#### 2. Home Component (Arcade Menu)
- **Location:** src/app/home/
- **Purpose:** Main arcade menu displaying available games
- **Styling:** Black background with magenta/cyan neon aesthetic
- **Features:**
  - Large "ARCADE GAMES" title with magenta (#ff00ff) glow effect and pulsing animation
  - Game selection buttons with cyan (#00ffff) gradient background
  - Snake game button with emoji icon (🐍) and "SNAKE" label
  - Footer text "SELECT A GAME TO START" with blinking animation
  - Responsive design for mobile devices
- **Behavior:** Uses signals to track selected game, navigates to SnakeHomeComponent when snake is selected

#### 3. Snake Home Component (Game Landing)
- **Location:** src/app/snake-home/
- **Purpose:** Landing page for Snake game with instructions
- **Styling:** Dark blue gradient background (#1a1a2e to #16213e) with cyan/green neon accents
- **Features:**
  - Animated background with rotating radial gradients
  - Floating snake emoji (🐍) with vertical animation
  - "SNAKE GAME" title in cyan with glowing text-shadow animation
  - Large "PLAY GAME" button with green-cyan gradient, ripple hover effect
  - Feature highlights: Classic Gameplay, Sound Effects, High Scores (with icons)
  - Instructions panel with frosted glass effect showing:
    - Arrow Keys or WASD for movement
    - Space or P for pause
  - "BACK TO ARCADE" button in top-left with green gradient
- **Behavior:**
  - Toggle between landing page and game using signal
  - Emit event to return to arcade menu
  - Show back button during gameplay

#### 4. Snake Game Component (Main Game)
- **Location:** src/app/snake-game/
- **Purpose:** Full-screen playable Snake game

**Game Constants:**
- Grid size: 20px per cell
- Initial speed: 150ms
- Speed increment: 5ms faster per apple eaten
- Minimum speed: 50ms (maximum difficulty)

**Game Mechanics:**
- Snake starts with 3 segments in center, moving right
- Calculate grid dimensions based on window size (floor(width/20) × floor(height/20))
- Dynamic grid that recalculates on window resize (pause if playing)
- Snake movement controlled by arrow keys or WASD
- Cannot reverse direction (e.g., can't go left if moving right)
- Apple spawns randomly, avoiding snake body
- Eating apple increases score by 10 points and speeds up game
- Collision detection for walls and self-collision
- High score persistence using localStorage

**Game States (enum):**
- READY: Initial state, show instructions
- PLAYING: Active gameplay
- PAUSED: Game paused
- GAME_OVER: Collision detected

**Keyboard Controls:**
- Arrow keys / WASD: Direction control during gameplay
- Space / Enter: Start game (READY), restart (GAME_OVER)
- Space / P: Pause/resume during gameplay

**Visual Design:**
- Full viewport game board with dark blue background (#0f3460)
- Snake segments: Green-cyan gradient (#00ff87 to #60efff) with glow effect
- Snake head: Cyan-green gradient with stronger glow and 2px border
- Apple: Red apple emoji (🍎) with pulsing scale animation
- Score display: Fixed position top-right with frosted blue background and cyan borders
- Overlay messages: Semi-transparent dark blue with cyan glowing text
- Retro scanline effect overlay for authentic feel
- All text in 'Courier New' monospace font

**Audio:**
- Web Audio API for sound generation
- Eat sound: 800Hz to 400Hz sweep (0.1s duration)
- Game over sound: 400Hz to 100Hz sweep (0.5s duration)
- Graceful fallback if Web Audio API not supported

**Template Structure:**
- Game board sized to grid dimensions
- Snake segments rendered with @for loop, first segment has "snake-head" class
- Apple positioned absolutely with emoji
- Conditional overlays for each game state (READY, PAUSED, GAME_OVER)
- Score display visible only during PLAYING state
- Show high score in overlays when greater than 0
- New high score celebration with trophy emoji and special animation

**Responsive Behavior:**
- Mobile: Reduce font sizes, adjust spacing
- Handle window resize by recalculating grid
- Prevent default on all game keyboard events

### Global Styles

**src/styles.css:**
- Reset margins/padding globally
- Box-sizing: border-box
- HTML/body: 100% width/height, overflow hidden
- Background: black
- Font family: 'Courier New', monospace

**src/index.html:**
- Title: "spidergamez"
- Standard Angular bootstrap with `<app-root>`

### Angular Configuration

**angular.json:**
- Browser entry: src/main.ts
- Polyfills: zone.js
- Styles: src/styles.css
- Production budgets: 500kB warning, 1MB error for initial bundle
- Component styles: 4kB warning, 8kB error
- Output hashing enabled for production
- Project name in config: "fluffybeetle" (internal project name)

### Color Palette (Must Use These Exact Colors)

**Arcade Menu:**
- Background: #000000 (black)
- Title: #ff00ff (magenta) with glow
- Buttons: #00ffff to #00cccc gradient (cyan)
- Text: #00ffff (cyan)

**Snake Game:**
- Background: #1a1a2e to #16213e gradient (dark blue)
- Game board: #0f3460 (darker blue)
- Snake body: #00ff87 to #60efff gradient (green-cyan)
- Snake head: #60efff to #00ff87 gradient (cyan-green)
- Borders/accents: #00ffff and #00d9ff (cyan shades)
- High score: #ffd700 (gold)
- New high score: #ff6b6b (red)

### Key Implementation Details

1. **Use Angular Signals** for all reactive state (game state, score, high score, grid dimensions, selected game)
2. **Standalone components** with explicit imports array
3. **Modern Angular template syntax:** @if, @for, @else
4. **HostListener** decorators for keyboard and window events
5. **Game loop:** setInterval that clears and recreates when speed changes
6. **Lifecycle hooks:** ngOnInit for setup, ngOnDestroy for cleanup
7. **LocalStorage** for high score persistence (key: 'snakeHighScore')
8. **Protected class members** for template access, private for internal logic

### Deployment Configuration (GitHub Pages)

The application should be configured to deploy to GitHub Pages. This requires:
- Production build targeting the correct base href
- Build output to docs folder or using gh-pages branch
- Standard Angular production build process

### Testing

Configure vitest for unit testing with jsdom environment.

---

This prompt provides complete specifications to recreate the Snake game application with its exact visual style, game mechanics, component structure, and behavior. The neon aesthetic with dark backgrounds and glowing cyan/green/magenta colors should be preserved exactly as specified.
