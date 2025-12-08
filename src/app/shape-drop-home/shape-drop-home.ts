import { Component, output, signal } from '@angular/core';
import { ShapeDropComponent } from '../shape-drop/shape-drop.component';

@Component({
  selector: 'app-shape-drop-home',
  imports: [ShapeDropComponent],
  templateUrl: './shape-drop-home.html',
  styleUrl: './shape-drop-home.css',
  standalone: true
})
export class ShapeDropHome {
  backToArcade = output<void>();
  protected showGame = signal(false);

  protected startGame(): void {
    this.showGame.set(true);
  }

  protected handleBackToArcade(): void {
    this.showGame.set(false);
    this.backToArcade.emit();
  }
}
