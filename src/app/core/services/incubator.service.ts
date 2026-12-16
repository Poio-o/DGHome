import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  HatchResult,
  IncubatorSlot,
  IncubatorStateResponse,
  StarterEggOption,
} from '../models/incubator.models';
import { DigimonService } from './digimon.service';
import { EncyclopediaService } from './encyclopedia.service';
import { InventoryService } from './inventory.service';

@Injectable({ providedIn: 'root' })
export class IncubatorService {
  private readonly http = inject(HttpClient);
  private readonly digimonService = inject(DigimonService);
  private readonly inventoryService = inject(InventoryService);
  private readonly encyclopediaService = inject(EncyclopediaService);
  private readonly apiUrl = `${environment.apiUrl}/incubator`;

  readonly slots = signal<IncubatorSlot[]>([]);
  readonly starterOptions = signal<StarterEggOption[]>([]);
  readonly needsStarter = signal<boolean>(false);
  readonly isLoading = signal<boolean>(false);
  readonly isMutating = signal<boolean>(false);
  readonly hasLoaded = signal<boolean>(false);

  readonly activeCount = computed(
    () => this.slots().filter((s) => s.status !== 'EMPTY').length
  );

  loadState(force = false): Observable<IncubatorStateResponse> {
    if (!force && this.hasLoaded()) {
      return of({
        maxSlots: 4,
        needsStarter: this.needsStarter(),
        slots: this.slots(),
      });
    }

    this.isLoading.set(true);
    return this.http.get<{ status: string; data: IncubatorStateResponse }>(this.apiUrl).pipe(
      map((res) => res.data),
      tap((data) => {
        this.slots.set(data.slots);
        this.needsStarter.set(data.needsStarter);
        this.hasLoaded.set(true);
        this.isLoading.set(false);
      }),
      catchError(() => {
        this.isLoading.set(false);
        return of({ maxSlots: 4, needsStarter: this.needsStarter(), slots: this.slots() });
      })
    );
  }

  loadStarterOptions(): Observable<StarterEggOption[]> {
    return this.http
      .get<{ status: string; data: StarterEggOption[] }>(`${this.apiUrl}/starters`)
      .pipe(
        map((res) => res.data ?? []),
        tap((options) => this.starterOptions.set(options))
      );
  }

  claimStarter(eggItemId: string): Observable<IncubatorStateResponse> {
    this.isMutating.set(true);
    return this.http
      .post<{ status: string; data: IncubatorStateResponse }>(`${this.apiUrl}/starter`, {
        eggItemId,
      })
      .pipe(
        map((res) => res.data),
        tap({
          next: (data) => {
            this.slots.set(data.slots);
            this.needsStarter.set(false);
            this.hasLoaded.set(true);
            this.isMutating.set(false);
          },
          error: () => this.isMutating.set(false),
        })
      );
  }

  placeEgg(eggItemId: string, slotNumber?: number): Observable<IncubatorStateResponse> {
    this.isMutating.set(true);
    return this.http
      .post<{ status: string; data: IncubatorStateResponse }>(`${this.apiUrl}/place`, {
        eggItemId,
        slotNumber,
      })
      .pipe(
        map((res) => res.data),
        tap({
          next: (data) => {
            this.slots.set(data.slots);
            this.needsStarter.set(data.needsStarter);
            this.inventoryService.loadInventory(true).subscribe();
            this.isMutating.set(false);
          },
          error: () => this.isMutating.set(false),
        })
      );
  }

  hatchSlot(slotNumber: number): Observable<HatchResult> {
    this.isMutating.set(true);
    return this.http
      .post<{ status: string; data: HatchResult }>(`${this.apiUrl}/hatch`, { slotNumber })
      .pipe(
        map((res) => res.data),
        tap({
          next: () => {
            this.loadState(true).subscribe();
            this.digimonService.loadMyDigimons(true).subscribe();
            this.encyclopediaService.invalidate();
            this.isMutating.set(false);
          },
          error: () => this.isMutating.set(false),
        })
      );
  }
}