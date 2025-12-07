import { Component, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Hopper } from '../hopper/hopper';

@Component({
  selector: 'app-hopper-home',
  templateUrl: './hopper-home.html',
  imports: [CommonModule, Hopper],
  styleUrls: ['./hopper-home.css'],
  standalone: true
})
export class HopperHome {
  backToArcade = output<void>();
  protected showGame = signal(false);

  startGame(): void {
    this.showGame.set(true);
  }

  handleBackToArcade(): void {
    this.showGame.set(false);
    this.backToArcade.emit();
  }
}
