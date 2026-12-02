import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { FarmThemeId } from '../models/farm.models';
import {
  MAX_WALKING_DIGIMONS,
  type DigimonEvolutionsResponse,
  type EvolutionDirection,
  type EvolveDigimonResponse,
  type PlayerDigimon,
} from '../models/digimon.models';
import { MOCK_DIGIMONS } from '../mocks/mock-data';
import { EncyclopediaService } from './encyclopedia.service';


@Injectable({
  providedIn: 'root',
})
export class DigimonService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/digimons`;
  private readonly encyclopediaService = inject(EncyclopediaService);

  readonly myDigimons = signal<PlayerDigimon[]>([]);
  readonly selectedDigimon = signal<PlayerDigimon | null>(null);
  readonly isLoading = signal<boolean>(false);
  readonly isDemoMode = signal<boolean>(false);

  loadMyDigimons(force = false): Observable<PlayerDigimon[]> {
    if (!force && this.myDigimons().length > 0) {
      return of(this.myDigimons());
    }
    this.isLoading.set(true);
    return this.http.get<{ status: string; data: PlayerDigimon[] }>(`${this.apiUrl}/mine`).pipe(
      map((res) => res.data ?? []),
      tap((list) => {
        const useMock = list.length === 0;
        const finalData = useMock ? [...MOCK_DIGIMONS] : list;
        this.isDemoMode.set(useMock);
        this.myDigimons.set(finalData);

        if (finalData.length > 0) {
          const current = this.selectedDigimon();
          const found = current ? finalData.find((d) => d.id === current.id) : null;
          this.selectedDigimon.set(found || finalData[0]);
        } else {
          this.selectedDigimon.set(null);
        }
        this.isLoading.set(false);
      }),
      catchError((err) => {
        console.warn('Error al conectar con backend de Digimons, activando datos de prueba:', err);
        this.isDemoMode.set(true);
        this.myDigimons.set([...MOCK_DIGIMONS]);
        this.selectedDigimon.set(MOCK_DIGIMONS[0]);
        this.isLoading.set(false);
        return of([...MOCK_DIGIMONS]);
      })
    );
  }

  updateNickname(digimonId: string, newNickname: string): Observable<{ status: string; message: string }> {
    if (this.isDemoMode()) {
      this.updateLocalNickname(digimonId, newNickname);
      return of({ status: 'success', message: 'Nombre actualizado localmente' });
    }

    return this.http.patch<{ status: string; message: string }>(`${this.apiUrl}/${digimonId}`, { nickname: newNickname }).pipe(
      tap(() => {
        this.updateLocalNickname(digimonId, newNickname);
      })
    );
  }

  private updateLocalNickname(digimonId: string, newNickname: string): void {
    this.myDigimons.update((list) =>
      list.map((d) => (d.id === digimonId ? { ...d, nickname: newNickname } : d))
    );
    const sel = this.selectedDigimon();
    if (sel && sel.id === digimonId) {
      this.selectedDigimon.set({ ...sel, nickname: newNickname });
    }
  }

  applyFeedUpdate(digimonId: string, hungerRestored: number, friendshipGain: number): void {
    if (this.myDigimons().find((d) => d.id === digimonId)?.isWalking) return;

    this.myDigimons.update((list) =>
      list.map((d) => {
        if (d.id === digimonId) {
          return {
            ...d,
            hunger: Math.min(100, d.hunger + hungerRestored),
            friendship: Math.min(100, d.friendship + friendshipGain),
          };
        }
        return d;
      })
    );

    const sel = this.selectedDigimon();
    if (sel && sel.id === digimonId) {
      this.selectedDigimon.set({
        ...sel,
        hunger: Math.min(100, sel.hunger + hungerRestored),
        friendship: Math.min(100, sel.friendship + friendshipGain),
      });
    }
  }

  toggleFarmWalkingStatus(digimonId: string): void {
    const current = this.myDigimons().find((d) => d.id === digimonId);
    if (!current || current.isWalking) return;
    const prevStatus = current.isFarmWalking;
    const nextStatus = !prevStatus;

    this.setLocalFarmWalkingStatus(digimonId, nextStatus);

    if (!this.isDemoMode()) {
      this.http.patch(`${this.apiUrl}/${digimonId}`, { isFarmWalking: nextStatus }).subscribe({
        error: (err) => {
          console.warn('Error al actualizar estado en granja:', err);
          this.setLocalFarmWalkingStatus(digimonId, prevStatus);
        },
      });
    }
  }

  private setLocalFarmWalkingStatus(digimonId: string, isFarmWalking: boolean): void {
    this.myDigimons.update((list) =>
      list.map((d) => (d.id === digimonId ? { ...d, isFarmWalking } : d))
    );

    const sel = this.selectedDigimon();
    if (sel && sel.id === digimonId) {
      this.selectedDigimon.set({ ...sel, isFarmWalking });
    }
  }

  updateFarmMap(digimonId: string, farmMap: FarmThemeId): void {
    const current = this.myDigimons().find((d) => d.id === digimonId);
    if (!current) return;
    const prevMap: FarmThemeId = current.farmMap ?? 'default';

    this.setLocalFarmMap(digimonId, farmMap);

    if (!this.isDemoMode()) {
      this.http.patch(`${this.apiUrl}/${digimonId}`, { farmMap }).subscribe({
        error: (err) => {
          console.warn('Error al actualizar el mapa de granja:', err);
          this.setLocalFarmMap(digimonId, prevMap);
        },
      });
    }
  }

  private setLocalFarmMap(digimonId: string, farmMap: FarmThemeId): void {
    this.myDigimons.update((list) =>
      list.map((d) => (d.id === digimonId ? { ...d, farmMap } : d))
    );

    const sel = this.selectedDigimon();
    if (sel && sel.id === digimonId) {
      this.selectedDigimon.set({ ...sel, farmMap });
    }
  }

  setWalkingTeam(digimonIds: string[]): Observable<void> {
    const uniqueIds = [...new Set(digimonIds)];
    if (uniqueIds.length > MAX_WALKING_DIGIMONS) {
      return throwError(() => new Error(`El equipo móvil admite un máximo de ${MAX_WALKING_DIGIMONS} Digimons.`));
    }

    if (this.isDemoMode()) {
      this.updateLocalWalkingTeam(uniqueIds);
      return of(void 0);
    }

    return this.http.put<void>(`${this.apiUrl}/mine/walking`, { digimonIds: uniqueIds }).pipe(
      tap(() => this.updateLocalWalkingTeam(uniqueIds))
    );
  }

  private updateLocalWalkingTeam(digimonIds: string[]): void {
    const walkingIds = new Set(digimonIds);
    this.myDigimons.update((list) =>
      list.map((d) => ({ ...d, isWalking: walkingIds.has(d.id) }))
    );

    const selected = this.selectedDigimon();
    if (selected) {
      this.selectedDigimon.set({
        ...selected,
        isWalking: walkingIds.has(selected.id),
      });
    }
  }

  getEvolutions(digimonId: string): Observable<DigimonEvolutionsResponse> {
    return this.http
      .get<{ status: string; data: DigimonEvolutionsResponse }>(
        `${this.apiUrl}/${digimonId}/evolutions`
      )
      .pipe(map((res) => res.data));
  }

  evolveDigimon(
    digimonId: string,
    targetSpeciesId?: string,
    direction: EvolutionDirection = 'evolve'
  ): Observable<{ status: string; message: string; data: EvolveDigimonResponse }> {
    return this.http
      .post<{ status: string; message: string; data: EvolveDigimonResponse }>(
        `${this.apiUrl}/${digimonId}/evolve`,
        { targetSpeciesId, direction }
      )
      .pipe(
        tap((res) => {
          this.encyclopediaService.invalidate();
          const evolved = res.data.digimon;
          this.myDigimons.update((list) =>
            list.map((d) => (d.id === digimonId ? evolved : d))
          );
          const sel = this.selectedDigimon();
          if (sel && sel.id === digimonId) {
            this.selectedDigimon.set(evolved);
          }
        })
      );
  }
}


