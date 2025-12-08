import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpaceRocksHome } from '../space-rocks-home/space-rocks-home';
import { AlienInvadersHome } from '../alien-invaders-home/alien-invaders-home';
import { BustoutHome } from '../bustout-home/bustout-home';
import { HopperHome } from '../hopper-home/hopper-home';
import { SnakeHome } from '../snake-home/snake-home';
import { ShapeDropHome } from '../shape-drop-home/shape-drop-home';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, AlienInvadersHome, BustoutHome, HopperHome, SnakeHome, SpaceRocksHome, ShapeDropHome],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  selectedGame = signal<string | null>(null);

  selectGame(game: string): void {
    this.selectedGame.set(game);
  }

  backToArcade(): void {
    this.selectedGame.set(null);
  }
}
