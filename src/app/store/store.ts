import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ToastService } from '../core/services/toast.service';
import { IconComponent } from '../shared/components/icon/icon';

interface StoreTab {
  id: string;
  label: string;
}

interface StoreProduct {
  id: string;
  name: string;
  price: number;
}

@Component({
  selector: 'app-store',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './store.html',
  styleUrl: './store.css',
})
export class Store implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly currentUser = this.authService.currentUser;
  readonly selectedTab = signal('mega-offer');
  readonly selectedCategory = signal('starter-packs');

  readonly tabs: StoreTab[] = [
    { id: 'mega-offer', label: 'Mega Oferta' },
    { id: 'resources', label: 'Recursos' },
    { id: 'events', label: 'Tienda de eventos' },
  ];

  readonly categories = [
    { id: 'starter-packs', label: 'Paquetes de inicio' },
    { id: 'digimon-packs', label: 'Paquetes de Digimon' },
    { id: 'resource-packs', label: 'Paquetes de recursos' },
    { id: 'farmer-packs', label: 'Paquetes de granjero' },
    { id: 'collector-packs', label: 'Paquetes de coleccionista' },
  ];

  readonly products: StoreProduct[] = [
    { id: 'farmer-starter', name: 'Paquete del granjero principiante', price: 67 },
    { id: 'collector-starter', name: 'Paquete del coleccionista principiante', price: 67 },
    { id: 'general-starter', name: 'Paquete general del principiante', price: 67 },
  ];

  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      error: () => this.toast.error('Tienda', 'No se pudo cargar el saldo de tu cuenta.'),
    });
  }

  selectTab(tabId: string): void {
    this.selectedTab.set(tabId);
  }

  selectCategory(categoryId: string): void {
    this.selectedCategory.set(categoryId);
  }

  notifyPurchaseUnavailable(): void {
    this.toast.info('Tienda', 'Las compras estarán disponibles próximamente.');
  }
}
