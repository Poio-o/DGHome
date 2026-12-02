import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { IconComponent } from '../shared/components/icon/icon';
import { FarmService } from '../core/services/farm.service';
import { DigimonService } from '../core/services/digimon.service';
import type { FarmThemeId } from '../core/models/farm.models';

@Component({
  selector: 'app-farms',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './farms.html',
  styleUrl: './farms.css',
})
export class Farms implements OnInit {
  readonly farmService = inject(FarmService);
  private readonly digimonService = inject(DigimonService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.digimonService.loadMyDigimons().subscribe();
  }

  getDigimonCount(mapId: FarmThemeId): number {
    return this.digimonService
      .myDigimons()
      .filter((d) => d.isFarmWalking && !d.isWalking && (d.farmMap ?? 'default') === mapId)
      .length;
  }

  enterMap(mapId: FarmThemeId): void {
    this.farmService.setTheme(mapId);
    this.router.navigate(['/home']);
  }
}
