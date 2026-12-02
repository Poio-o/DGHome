import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FarmService } from '../../../core/services/farm.service';
import type { FarmThemeId } from '../../../core/models/farm.models';

@Component({
  selector: 'app-farm-background-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-selector-wrap">
      <button
        type="button"
        class="selector-trigger"
        [class.is-open]="isOpen()"
        [attr.aria-expanded]="isOpen()"
        aria-haspopup="dialog"
        aria-label="Seleccionar fondo de la granja"
        (click)="toggleOpen()"
      >
        <img
          [src]="farmService.activeTheme().thumbnailUrl"
          [alt]="farmService.activeTheme().name"
          class="trigger-thumb"
        />
        <span class="trigger-meta">
          <span class="trigger-kicker">Escenario</span>
          <span class="trigger-name">{{ farmService.activeTheme().name }}</span>
        </span>
        <span class="trigger-arrow" aria-hidden="true">{{ isOpen() ? '▲' : '▼' }}</span>
      </button>

      @if (isOpen()) {
        <div
          class="selector-popover"
          role="dialog"
          aria-label="Selector de escenarios de la Digigranja"
        >
          <div class="popover-header">
            <h2 class="popover-title">Escenarios de la Digigranja</h2>
            <button
              type="button"
              class="popover-close"
              aria-label="Cerrar selector"
              (click)="close()"
            >
              ✕
            </button>
          </div>

          <div class="theme-grid">
            @for (theme of farmService.availableThemes(); track theme.id) {
              <button
                type="button"
                class="theme-card"
                [class.is-active]="theme.id === farmService.activeThemeId()"
                [attr.aria-pressed]="theme.id === farmService.activeThemeId()"
                (click)="selectTheme(theme.id)"
              >
                <div class="theme-thumb-box">
                  <img
                    [src]="theme.thumbnailUrl"
                    [alt]="theme.name"
                    class="theme-thumb"
                  />
                  <span
                    class="theme-badge"
                    [style.background]="theme.primaryColor"
                  >
                    {{ theme.badge }}
                  </span>
                  @if (theme.id === farmService.activeThemeId()) {
                    <span class="theme-active-pill">Activo</span>
                  }
                </div>

                <div class="theme-info">
                  <strong class="theme-name">{{ theme.name }}</strong>
                  <span class="theme-desc">{{ theme.description }}</span>
                </div>
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
  styleUrl: './farm-background-selector.css',
})
export class FarmBackgroundSelectorComponent {
  readonly farmService = inject(FarmService);
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly isOpen = signal(false);

  toggleOpen(): void {
    this.isOpen.update((open) => !open);
  }

  close(): void {
    this.isOpen.set(false);
  }

  selectTheme(themeId: FarmThemeId): void {
    this.farmService.setTheme(themeId);
    this.close();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isOpen()) {
      this.close();
    }
  }
}
