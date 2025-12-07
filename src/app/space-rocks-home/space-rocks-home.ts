import { Component, EventEmitter, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpaceRocks } from '../space-rocks/space-rocks';

@Component({
  selector: 'app-space-rocks-home',
  standalone: true,
  imports: [CommonModule, SpaceRocks],
  templateUrl: './space-rocks-home.html',
  styleUrls: ['./space-rocks-home.css']
})
export class SpaceRocksHome {
  @Output() backToArcade = new EventEmitter<void>();
  showGame = signal(false);

  startGame(): void {
    this.showGame.set(true);
  }

  exitGame(): void {
    this.showGame.set(false);
  }

  onBackToArcade(): void {
    this.backToArcade.emit();
  }
}
