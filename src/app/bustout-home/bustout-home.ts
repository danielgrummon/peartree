import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Bustout } from '../bustout/bustout';

@Component({
  selector: 'app-bustout-home',
  standalone: true,
  imports: [CommonModule, Bustout],
  templateUrl: './bustout-home.html',
  styleUrl: './bustout-home.css'
})
export class BustoutHome {
  gameActive = signal(false);

  startGame(): void {
    this.gameActive.set(true);
  }

  exitToMenu(): void {
    this.gameActive.set(false);
  }
}
