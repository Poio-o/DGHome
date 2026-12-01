import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { EncyclopediaEntry, EncyclopediaResponse, EncyclopediaSummary } from '../models/encyclopedia.models';

@Injectable({ providedIn: 'root' })
export class EncyclopediaService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/encyclopedia`;

    readonly entries = signal<EncyclopediaEntry[]>([]);
    readonly summary = signal<EncyclopediaSummary>({
        totalSpecies: 0,
        discoveredCount: 0,
        completionPercentage: 0,
    });
    readonly isLoading = signal<boolean>(false);
    readonly hasLoaded = signal<boolean>(false);
    readonly errorMessage = signal<string | null>(null);

    loadEncyclopedia(force = false): Observable<EncyclopediaResponse> {
        if (!force && this.hasLoaded()) {
            return of({ summary: this.summary(), entries: this.entries() });
        }

        this.isLoading.set(true);
        this.errorMessage.set(null);

        return this.http.get<{ status: string; data: EncyclopediaResponse }>(this.apiUrl).pipe(
            map((res) => res.data),
            tap((data) => {
                this.summary.set(data.summary);
                this.entries.set(data.entries);
                this.hasLoaded.set(true);
                this.isLoading.set(false);
            }),
            catchError((err) => {
                console.error('Error cargando Digipedia:', err);
                this.errorMessage.set('No se pudo cargar la Digipedia.');
                this.isLoading.set(false);
                return of({ summary: this.summary(), entries: this.entries() });
            })
        );
    }

    invalidate(): void {
        this.hasLoaded.set(false);
    }
}