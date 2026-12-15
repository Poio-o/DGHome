import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IncubatorService } from '../../../core/services/incubator.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-starter-egg-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './starter-egg-modal.html',
  styleUrl: './starter-egg-modal.css',
})
export class StarterEggModalComponent implements OnInit {
  readonly incubatorService = inject(IncubatorService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly selectedEggId = signal<string | null>(null);

  ngOnInit(): void {
    this.incubatorService.loadStarterOptions().subscribe((options) => {
      if (options.length > 0 && !this.selectedEggId()) {
        this.selectedEggId.set(options[0].itemId);
      }
    });
  }

  confirmStarter(): void {
    const eggId = this.selectedEggId();
    if (!eggId) return;

    this.incubatorService.claimStarter(eggId).subscribe({
      next: () => {
        this.toast.success('¡Huevo recibido!', 'Tu primer Digihuevo ya se está incubando.');
        this.router.navigate(['/digimon'], { queryParams: { tab: 'eggs' } });
      },
      error: (err) => {
        this.toast.error('Error', err?.error?.message || 'No se pudo asignar el huevo inicial.');
      },
    });
  }
}
