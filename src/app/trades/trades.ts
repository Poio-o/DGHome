import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../shared/components/icon/icon';
import { TradeService } from '../core/services/trade.service';
import { DigimonService } from '../core/services/digimon.service';
import { ToastService } from '../core/services/toast.service';
import { AudioService } from '../core/services/audio.service';
import type { PlayerDigimon } from '../core/models/digimon.models';
import type { TradeDigimonPreview, TradePartner } from '../core/models/trade.models';

@Component({
  selector: 'app-trades',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IconComponent],
  templateUrl: './trades.html',
  styleUrl: './trades.css',
})
export class Trades implements OnInit {
  readonly tradeService = inject(TradeService);
  readonly digimonService = inject(DigimonService);
  private readonly toast = inject(ToastService);
  private readonly audioService = inject(AudioService);

  readonly activeTab = signal<'inbox' | 'create'>('inbox');
  readonly partnerQuery = signal('');
  readonly selectedMyDigimon = signal<PlayerDigimon | null>(null);
  readonly selectedPartner = signal<TradePartner | null>(null);
  readonly selectedPartnerDigimon = signal<TradeDigimonPreview | null>(null);

  readonly isQuotaExhausted = computed(() => this.tradeService.monthlyWebTradesLeft() <= 0);
  readonly isLastTrade = computed(() => this.tradeService.monthlyWebTradesLeft() === 1);

  readonly canSubmitOffer = computed(() => {
    const mine = this.selectedMyDigimon();
    const partner = this.selectedPartner();
    const target = this.selectedPartnerDigimon();
    return (
      !this.isQuotaExhausted() &&
      !this.tradeService.isSubmitting() &&
      !!mine &&
      !mine.isWalking &&
      !!partner &&
      !!target
    );
  });

  ngOnInit(): void {
    this.tradeService.loadPendingTrades().subscribe({
      error: () => this.toast.error('Intercambios', 'No se pudo cargar el buzón de intercambios.'),
    });
    this.digimonService.loadMyDigimons(true).subscribe();
    this.tradeService.searchPartners('').subscribe();
  }

  selectTab(tab: 'inbox' | 'create'): void {
    this.activeTab.set(tab);
  }

  searchPartners(): void {
    this.tradeService.searchPartners(this.partnerQuery()).subscribe({
      error: () => this.toast.error('Intercambios', 'No se pudo buscar entrenadores.'),
    });
  }

  pickMyDigimon(d: PlayerDigimon): void {
    if (d.isWalking) {
      this.toast.info('En paseo móvil', 'Retira este Digimon del equipo móvil antes de ofrecerlo.');
      return;
    }
    this.selectedMyDigimon.set(d);
  }

  pickPartner(partner: TradePartner): void {
    this.selectedPartner.set(partner);
    this.selectedPartnerDigimon.set(null);
  }

  pickPartnerDigimon(digi: TradeDigimonPreview): void {
    this.selectedPartnerDigimon.set(digi);
  }

  submitOffer(): void {
    const mine = this.selectedMyDigimon();
    const partner = this.selectedPartner();
    const target = this.selectedPartnerDigimon();
    if (!mine || !partner || !target || !this.canSubmitOffer()) return;

    this.tradeService
      .createOffer({
        receiverUserId: partner.id,
        senderDigimonId: mine.id,
        receiverDigimonId: target.id,
      })
      .subscribe({
        next: () => {
          this.audioService.playSfx('success');
          this.toast.success(
            'Oferta enviada',
            `Has ofrecido a ${mine.nickname} a cambio de ${target.nickname}.`
          );
          this.selectedMyDigimon.set(null);
          this.selectedPartnerDigimon.set(null);
          this.activeTab.set('inbox');
        },
        error: (err) => {
          this.audioService.playSfx('error');
          this.toast.error('Intercambios', err?.error?.message || 'No se pudo enviar la oferta.');
        },
      });
  }

  acceptOffer(tradeId: string): void {
    if (this.isQuotaExhausted() || this.tradeService.isSubmitting()) return;

    this.tradeService.acceptTrade(tradeId).subscribe({
      next: () => {
        this.audioService.playSfx('success');
        this.toast.success('Intercambio completado', 'Las criaturas han cambiado de entrenador.');
        this.digimonService.loadMyDigimons(true).subscribe();
      },
      error: (err) => {
        this.audioService.playSfx('error');
        this.toast.error('Intercambios', err?.error?.message || 'No se pudo aceptar el intercambio.');
      },
    });
  }

  rejectOffer(tradeId: string, isIncoming: boolean): void {
    if (this.tradeService.isSubmitting()) return;

    this.tradeService.rejectTrade(tradeId).subscribe({
      next: () => {
        this.toast.info(
          'Intercambio actualizado',
          isIncoming ? 'Has rechazado la oferta.' : 'Has cancelado tu oferta.'
        );
      },
      error: (err) => {
        this.toast.error('Intercambios', err?.error?.message || 'No se pudo actualizar el intercambio.');
      },
    });
  }
}
