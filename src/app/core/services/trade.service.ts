import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  CreateTradeOfferRequest,
  PendingTradesResponse,
  TradeOfferView,
  TradePartner,
} from '../models/trade.models';

@Injectable({
  providedIn: 'root',
})
export class TradeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/trades`;

  readonly monthlyWebTradesLeft = signal<number>(3);
  readonly monthlyWebTradesLimit = signal<number>(3);
  readonly incoming = signal<TradeOfferView[]>([]);
  readonly outgoing = signal<TradeOfferView[]>([]);
  readonly history = signal<TradeOfferView[]>([]);
  readonly partners = signal<TradePartner[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly isSubmitting = signal<boolean>(false);

  loadPendingTrades(): Observable<PendingTradesResponse> {
    this.isLoading.set(true);
    return this.http
      .get<{ status: string; data: PendingTradesResponse }>(`${this.apiUrl}/pending`)
      .pipe(
        map((res) => res.data),
        tap({
          next: (data) => {
            this.monthlyWebTradesLeft.set(data.monthlyWebTradesLeft);
            this.monthlyWebTradesLimit.set(data.monthlyWebTradesLimit);
            this.incoming.set(data.incoming);
            this.outgoing.set(data.outgoing);
            this.history.set(data.history);
            this.isLoading.set(false);
          },
          error: () => {
            this.isLoading.set(false);
          },
        })
      );
  }

  searchPartners(username: string): Observable<TradePartner[]> {
    const params = username.trim()
      ? new HttpParams().set('username', username.trim())
      : new HttpParams();

    return this.http
      .get<{ status: string; data: TradePartner[] }>(`${this.apiUrl}/partners`, { params })
      .pipe(
        map((res) => res.data ?? []),
        tap((list) => this.partners.set(list))
      );
  }

  createOffer(payload: CreateTradeOfferRequest): Observable<TradeOfferView> {
    this.isSubmitting.set(true);
    return this.http
      .post<{ status: string; data: TradeOfferView }>(`${this.apiUrl}/offer`, payload)
      .pipe(
        map((res) => res.data),
        tap({
          next: (trade) => {
            this.outgoing.update((list) => [trade, ...list]);
            this.isSubmitting.set(false);
          },
          error: () => {
            this.isSubmitting.set(false);
          },
        })
      );
  }

  acceptTrade(
    tradeId: string
  ): Observable<{ trade: TradeOfferView; monthlyWebTradesLeft: number }> {
    this.isSubmitting.set(true);
    return this.http
      .post<{
        status: string;
        data: { trade: TradeOfferView; monthlyWebTradesLeft: number };
      }>(`${this.apiUrl}/accept`, { tradeId })
      .pipe(
        map((res) => res.data),
        tap({
          next: (result) => {
            this.monthlyWebTradesLeft.set(result.monthlyWebTradesLeft);
            this.incoming.update((list) => list.filter((t) => t.id !== tradeId));
            this.history.update((list) => [result.trade, ...list]);
            this.isSubmitting.set(false);
          },
          error: () => {
            this.isSubmitting.set(false);
          },
        })
      );
  }

  rejectTrade(tradeId: string): Observable<TradeOfferView> {
    this.isSubmitting.set(true);
    return this.http
      .post<{ status: string; data: TradeOfferView }>(`${this.apiUrl}/reject`, { tradeId })
      .pipe(
        map((res) => res.data),
        tap({
          next: (trade) => {
            this.incoming.update((list) => list.filter((t) => t.id !== tradeId));
            this.outgoing.update((list) => list.filter((t) => t.id !== tradeId));
            this.history.update((list) => [trade, ...list]);
            this.isSubmitting.set(false);
          },
          error: () => {
            this.isSubmitting.set(false);
          },
        })
      );
  }
}
