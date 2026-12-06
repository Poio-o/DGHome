import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FarmService } from '../../../core/services/farm.service';
import { DigimonService } from '../../../core/services/digimon.service';

@Component({
  selector: 'app-farm-toolbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="farm-hud" aria-label="Controles de la Digigranja">
      <button
        type="button"
        class="selector-trigger"
        routerLink="/farms"
        title="Elegir escenario de la granja"
        aria-label="Elegir escenario de la granja"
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
        <span class="trigger-arrow" aria-hidden="true">→</span>
      </button>

      <div class="hud-actions">
        <div class="counter-badge" title="Criaturas activas en la granja">
          <svg class="counter-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14">
            <path d="M12 2a5 5 0 0 1 5 5v3a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5z"></path>
            <path d="M19 11v2a7 7 0 0 1-14 0v-2"></path>
          </svg>
          <span class="counter-num">{{ activeCreaturesCount() }} Digimons</span>
        </div>

        <button
          type="button"
          class="ctrl-btn btn-center"
          (click)="farmService.centerCamera()"
          title="Centrar la cámara en el medio del mapa"
        >
          Centrar
        </button>

        <button
          type="button"
          class="ctrl-btn btn-gather"
          data-no-click-sfx
          (click)="farmService.callAllToCenter()"
          title="Llamar a todos los Digimons al centro"
        >
          Reunir
        </button>
      </div>
    </header>
  `,
  styleUrl: './farm-toolbar.css',
})
export class FarmToolbarComponent {
  readonly farmService = inject(FarmService);
  readonly digimonService = inject(DigimonService);

  readonly activeCreaturesCount = computed(() => {
    const activeMap = this.farmService.activeThemeId();
    return this.digimonService
      .myDigimons()
      .filter((d) => d.isFarmWalking && !d.isWalking && (d.farmMap ?? 'default') === activeMap).length;
  });
}