import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../shared/components/icon/icon';
import { FarmCanvasComponent } from '../shared/components/farm/farm-canvas';
import { FarmToolbarComponent } from '../shared/components/farm/farm-toolbar';
import { FarmDigimonModalComponent } from '../shared/components/farm/farm-digimon-modal';
import { DigimonService } from '../core/services/digimon.service';
import { AudioService } from '../core/services/audio.service';
import { IncubatorService } from '../core/services/incubator.service';
import { StarterEggModalComponent } from '../shared/components/starter-egg-modal/starter-egg-modal';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [IconComponent, RouterLink, FarmCanvasComponent, FarmToolbarComponent, FarmDigimonModalComponent, StarterEggModalComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly digimonService = inject(DigimonService);
  private readonly audioService = inject(AudioService);
  private readonly incubatorService = inject(IncubatorService);

  ngOnInit(): void {
    this.digimonService.loadMyDigimons(true).subscribe();
    this.incubatorService.loadState(true).subscribe();
    this.audioService.playBgm('farm_ambient');
  }
}
