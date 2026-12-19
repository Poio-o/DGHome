import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DigimonService } from '../core/services/digimon.service';
import { FarmService } from '../core/services/farm.service';
import type { FarmThemeId } from '../core/models/farm.models';
import { ToastService } from '../core/services/toast.service';
import { IconComponent } from '../shared/components/icon/icon';
import { MAX_WALKING_DIGIMONS, type PlayerDigimon } from '../core/models/digimon.models';
import { AudioService } from '../core/services/audio.service';
import { IncubatorService } from '../core/services/incubator.service';
import { InventoryService } from '../core/services/inventory.service';
import type { HatchResult, IncubatorSlot } from '../core/models/incubator.models';

@Component({
  selector: 'app-digimon',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IconComponent],
  templateUrl: './digimon.html',
  styleUrl: './digimon.css',
})
export class Digimon implements OnInit, OnDestroy {
  readonly digimonService = inject(DigimonService);
  readonly farmService = inject(FarmService);
  readonly toastService = inject(ToastService);
  readonly incubatorService = inject(IncubatorService);
  readonly inventoryService = inject(InventoryService);
  readonly audioService = inject(AudioService);
  readonly route = inject(ActivatedRoute);

  readonly searchQuery = signal('');
  readonly isFiltersOpen = signal(false);
  readonly isEditingNickname = signal(false);
  readonly nicknameDraft = signal('');
  readonly isSavingNickname = signal(false);
  readonly isSavingWalkingTeam = signal(false);

  readonly filterGeneration = signal('ALL');
  readonly filterType = signal('ALL');
  readonly filterAttribute = signal('ALL');
  readonly filterStatus = signal<'ALL' | 'MOBILE' | 'FARM' | 'PC'>('ALL');
  readonly sortOption = signal<'default' | 'level-desc' | 'level-asc' | 'hunger-desc' | 'hunger-asc'>('default');

  readonly maxWalkingDigimons = MAX_WALKING_DIGIMONS;
  readonly walkingDigimonCount = computed(
    () => this.digimonService.myDigimons().filter((d) => d.isWalking).length
  );

  readonly generationOptions = ['ALL', 'Baby I', 'Baby II', 'Rookie', 'Champion', 'Ultimate', 'Mega'];
  readonly typeOptions = ['ALL', 'Dragon', 'Beast', 'Machine', 'Mago', 'Reptile', 'Insect', 'Angel', 'Cyborg', 'Ghost'];
  readonly attributeOptions = ['ALL', 'Vaccine', 'Virus', 'Data', 'Free'];

  readonly activeTab = signal<'digimons' | 'eggs'>('digimons');
  readonly selectedSlotNumber = signal<number>(1);
  readonly nowMs = signal<number>(Date.now());
  readonly isEggSelectModalOpen = signal<boolean>(false);
  readonly hatchingSlotNumber = signal<number | null>(null);
  readonly hatchedResult = signal<HatchResult | null>(null);
  tickTimerId: ReturnType<typeof setInterval> | null = null;

  readonly filteredDigimons = computed(() => {
    let list = [...this.digimonService.myDigimons()];

    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        (d) =>
          d.nickname.toLowerCase().includes(q) ||
          d.speciesName.toLowerCase().includes(q)
      );
    }

    const gen = this.filterGeneration();
    if (gen !== 'ALL') {
      list = list.filter((d) => d.generation.toLowerCase() === gen.toLowerCase());
    }

    const t = this.filterType();
    if (t !== 'ALL') {
      list = list.filter((d) => d.type.toLowerCase() === t.toLowerCase());
    }

    const attr = this.filterAttribute();
    if (attr !== 'ALL') {
      list = list.filter((d) => d.attribute.toLowerCase() === attr.toLowerCase());
    }

    const status = this.filterStatus();
    if (status === 'MOBILE') {
      list = list.filter((d) => d.isWalking);
    } else if (status === 'FARM') {
      list = list.filter((d) => d.isFarmWalking && !d.isWalking);
    } else if (status === 'PC') {
      list = list.filter((d) => !d.isWalking);
    }

    const sort = this.sortOption();
    if (sort === 'level-desc') {
      list.sort((a, b) => b.level - a.level);
    } else if (sort === 'level-asc') {
      list.sort((a, b) => a.level - b.level);
    } else if (sort === 'hunger-desc') {
      list.sort((a, b) => b.hunger - a.hunger);
    } else if (sort === 'hunger-asc') {
      list.sort((a, b) => a.hunger - b.hunger);
    }

    return list;
  });

  readonly selectedDigimon = computed(() => {
    const sel = this.digimonService.selectedDigimon();
    if (sel) return sel;
    const all = this.digimonService.myDigimons();
    return all.length > 0 ? all[0] : null;
  });

  readonly selectedSlot = computed(() =>
    this.incubatorService.slots().find((s) => s.slotNumber === this.selectedSlotNumber()) ?? null
  );

  readonly availableInventoryEggs = computed(() =>
    this.inventoryService.items().filter((i) => i.category === 'HUEVO' && i.quantity > 0)
  );

  ngOnInit(): void {
    this.digimonService.loadMyDigimons(true).subscribe();
    this.incubatorService.loadState(true).subscribe();
    this.inventoryService.loadInventory(true).subscribe();

    this.route.queryParams.subscribe((params) => {
      if (params['tab'] === 'eggs') {
        this.activeTab.set('eggs');
        this.incubatorService.loadState(true).subscribe();
      }
    });

    this.tickTimerId = setInterval(() => {
      this.nowMs.set(Date.now());
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.tickTimerId) {
      clearInterval(this.tickTimerId);
      this.tickTimerId = null;
    }
  }

  selectSlot(slotNumber: number): void {
    this.selectedSlotNumber.set(slotNumber);
  }

  getRemainingSeconds(slot: IncubatorSlot): number {
    if (slot.status === 'READY') return 0;
    if (slot.hatchReadyAt) {
      const diffMs = new Date(slot.hatchReadyAt).getTime() - this.nowMs();
      return Math.max(0, Math.ceil(diffMs / 1000));
    }
    return Math.max(0, slot.remainingSeconds);
  }

  isSlotReady(slot: IncubatorSlot): boolean {
    return slot.status === 'READY' || (slot.status === 'INCUBATING' && this.getRemainingSeconds(slot) <= 0);
  }

  getProgressPercent(slot: IncubatorSlot): number {
    if (this.isSlotReady(slot)) return 100;
    if (slot.totalDurationSeconds > 0) {
      const elapsed = slot.totalDurationSeconds - this.getRemainingSeconds(slot);
      return Math.min(100, Math.max(0, Math.round((elapsed / slot.totalDurationSeconds) * 100)));
    }
    return Math.min(100, Math.max(0, slot.progressPercent));
  }

  formatRemaining(seconds: number): string {
    const s = Math.max(0, Math.floor(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(rem)}` : `${pad(m)}:${pad(rem)}`;
  }

  openEggSelectModal(): void {
    this.inventoryService.loadInventory(true).subscribe();
    this.isEggSelectModalOpen.set(true);
  }

  closeEggSelectModal(): void {
    this.isEggSelectModalOpen.set(false);
  }

  placeEggInSelectedSlot(eggItemId: string): void {
    const slotNum = this.selectedSlotNumber();
    this.incubatorService.placeEgg(eggItemId, slotNum).subscribe({
      next: () => {
        this.isEggSelectModalOpen.set(false);
        this.toastService.success('Huevo colocado', `Incubando en la ranura ${slotNum}.`);
      },
      error: (err) => {
        this.toastService.error('No se pudo colocar el huevo', err?.error?.message || 'Inténtalo de nuevo.');
      },
    });
  }

  hatchSelectedSlot(slot: IncubatorSlot): void {
    if (!this.isSlotReady(slot) || this.hatchingSlotNumber() !== null) return;
    this.hatchingSlotNumber.set(slot.slotNumber);
    this.incubatorService.hatchSlot(slot.slotNumber).subscribe({
      next: (result) => {
        this.hatchingSlotNumber.set(null);
        this.hatchedResult.set(result);
        this.toastService.success('¡Eclosión completada!', `¡Ha nacido ${result.digimon.speciesName}!`);
      },
      error: (err) => {
        this.hatchingSlotNumber.set(null);
        this.toastService.error('No se pudo eclosionar', err?.error?.message || 'Inténtalo de nuevo.');
      },
    });
  }

  closeHatchedModal(goToDigimons = false): void {
    const res = this.hatchedResult();
    this.hatchedResult.set(null);
    if (goToDigimons && res) {
      this.digimonService.selectedDigimon.set(res.digimon);
      this.activeTab.set('digimons');
    }
  }

  selectDigimon(d: PlayerDigimon): void {
    this.isEditingNickname.set(false);
    this.digimonService.selectedDigimon.set(d);
  }

  changeDigimonMap(digimonId: string, mapId: string): void {
    this.digimonService.updateFarmMap(digimonId, mapId as FarmThemeId);
  }

  startNicknameEdit(nickname: string): void {
    this.nicknameDraft.set(nickname);
    this.isEditingNickname.set(true);
  }

  cancelNicknameEdit(): void {
    this.isEditingNickname.set(false);
  }

  saveNickname(digimonId: string): void {
    const newNickname = this.nicknameDraft().trim();
    if (!newNickname || this.isSavingNickname()) return;

    this.persistNickname(digimonId, newNickname, 'Mote actualizado', `Ahora se llama ${newNickname}.`);
  }

  resetNickname(digimonId: string, speciesName: string): void {
    if (this.isSavingNickname()) return;

    this.persistNickname(
      digimonId,
      speciesName,
      'Mote eliminado',
      `Se ha restaurado el nombre ${speciesName}.`
    );
  }

  private persistNickname(
    digimonId: string,
    nickname: string,
    successTitle: string,
    successMessage: string
  ): void {
    this.isSavingNickname.set(true);
    this.digimonService.updateNickname(digimonId, nickname).subscribe({
      next: () => {
        this.isSavingNickname.set(false);
        this.isEditingNickname.set(false);
        this.toastService.success(successTitle, successMessage);
      },
      error: (err) => {
        this.isSavingNickname.set(false);
        this.toastService.error(
          'No se pudo cambiar el mote',
          err?.error?.message || 'Inténtalo de nuevo más tarde.'
        );
      },
    });
  }

  toggleFarmStatus(digimonId: string): void {
    this.digimonService.toggleFarmWalkingStatus(digimonId);
  }

  toggleWalkingTeamMember(digimonId: string, isWalking: boolean): void {
    if (this.isSavingWalkingTeam()) return;

    const currentTeam = this.digimonService.myDigimons().filter((d) => d.isWalking);
    const nextTeam = isWalking
      ? [...currentTeam.map((d) => d.id), digimonId]
      : currentTeam.filter((d) => d.id !== digimonId).map((d) => d.id);

    if (nextTeam.length > MAX_WALKING_DIGIMONS) {
      this.toastService.error(
        'Equipo móvil completo',
        `Solo puedes asignar ${MAX_WALKING_DIGIMONS} Digimons al móvil.`
      );
      return;
    }

    const digimon = this.digimonService.myDigimons().find((d) => d.id === digimonId);
    this.isSavingWalkingTeam.set(true);
    this.digimonService.setWalkingTeam(nextTeam).subscribe({
      next: () => {
        this.isSavingWalkingTeam.set(false);
        this.toastService.success(
          isWalking ? 'Asignado al móvil' : 'Retirado del móvil',
          isWalking
            ? `${digimon?.nickname ?? 'El Digimon'} ya forma parte del equipo móvil.`
            : `${digimon?.nickname ?? 'El Digimon'} ha vuelto al PC.`
        );
      },
      error: (err) => {
        this.isSavingWalkingTeam.set(false);
        this.toastService.error(
          'No se pudo actualizar el equipo móvil',
          err?.error?.message || err?.message || 'Inténtalo de nuevo más tarde.'
        );
      },
    });
  }

  toggleFilters(): void {
    this.isFiltersOpen.update((v) => !v);
  }

  resetFilters(): void {
    this.filterGeneration.set('ALL');
    this.filterType.set('ALL');
    this.filterAttribute.set('ALL');
    this.filterStatus.set('ALL');
    this.sortOption.set('default');
    this.searchQuery.set('');
  }
}
