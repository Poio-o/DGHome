import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  BuyItemRequest,
  BuyItemResponse,
  ShopItem,
  UserBalance,
} from '../models/shop.models';

@Injectable({
  providedIn: 'root',
})
export class ShopService {
  private readonly http = inject(HttpClient);
  private readonly shopUrl = `${environment.apiUrl}/shop`;
  private readonly usersUrl = `${environment.apiUrl}/users`;

  readonly items = signal<ShopItem[]>([]);
  readonly balance = signal<UserBalance | null>(null);
  readonly isLoading = signal(false);
  readonly isBuying = signal(false);

  loadItems(): Observable<ShopItem[]> {
    this.isLoading.set(true);
    return this.http.get<{ status: string; data: ShopItem[] }>(`${this.shopUrl}/items`).pipe(
      map((res) => res.data ?? []),
      tap({
        next: (list) => {
          this.items.set(list);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      })
    );
  }

  loadBalance(): Observable<UserBalance> {
    return this.http.get<{ status: string; data: UserBalance }>(`${this.usersUrl}/balance`).pipe(
      map((res) => res.data),
      tap((bal) => {
        this.balance.set(bal);
      })
    );
  }

  buyItem(payload: BuyItemRequest): Observable<BuyItemResponse> {
    this.isBuying.set(true);
    return this.http
      .post<{ status: string; message: string; data: BuyItemResponse }>(
        `${this.shopUrl}/buy`,
        payload
      )
      .pipe(
        map((res) => res.data),
        tap({
          next: (result) => {
            this.balance.set(result.balance);
            this.isBuying.set(false);
          },
          error: () => {
            this.isBuying.set(false);
          },
        })
      );
  }
}
