import { Component, output, signal } from '@angular/core';
import { Snake } from '../snake/snake';

@Component({
  selector: 'app-snake-home',
  imports: [Snake],
  templateUrl: './snake-home.html',
  styleUrl: './snake-home.css',
})
export class SnakeHome {
  backToArcade = output<void>();
  protected showGame = signal(false);

  protected playGame(): void {
    this.showGame.set(true);
  }

  protected handleBackToArcade(): void {
    this.showGame.set(false);
    this.backToArcade.emit();
  }
}
