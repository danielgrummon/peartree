import { Component, output, signal } from '@angular/core';
import { AlienInvaders } from '../alien-invaders/alien-invaders';

@Component({
  selector: 'app-alien-invaders-home',
  imports: [AlienInvaders],
  templateUrl: './alien-invaders-home.html',
  styleUrl: './alien-invaders-home.css'
})
export class AlienInvadersHome {
  backToArcade = output();
  protected gameStarted = signal(false);

  startGame() {
    this.gameStarted.set(true);
  }

  exitToMenu() {
    this.gameStarted.set(false);
  }

  goBackToArcade() {
    this.backToArcade.emit();
  }
}
