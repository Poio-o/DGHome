import { Component, HostListener, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/components/toast/toast';
import { AudioService } from './core/services/audio.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent],
  templateUrl: './app.html',
  styles: [':host { display: block; width: 100vw; height: 100dvh; overflow: hidden; position: relative; }'],
})
export class App implements OnInit {
  private readonly audioService = inject(AudioService);

  ngOnInit(): void {
    this.audioService.preloadSfx(['click']);
  }

  @HostListener('document:contextmenu', ['$event'])
  onDocumentContextMenu(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('img')) {
      event.preventDefault();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const button = target?.closest('button, [role="button"]');
    if (!button) return;
    if (button.hasAttribute('disabled') || button.getAttribute('aria-disabled') === 'true') return;
    if (button.hasAttribute('data-no-click-sfx')) return;

    this.audioService.playSfx('click');
  }
}