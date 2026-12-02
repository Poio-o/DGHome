import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ShopService } from '../core/services/shop.service';
import { ToastService } from '../core/services/toast.service';
import { AudioService } from '../core/services/audio.service';
import { IconComponent } from '../shared/components/icon/icon';
import type { ShopItem } from '../core/models/shop.models';

interface StoreMenuOption {
  id: string;
  label: string;
}

const SECTION_CATEGORY_MAP: Record<string, string[]> = {
  'mega-offer': ['MEGA_OFERTA'],
  resources: ['COMIDA', 'CURACION', 'CHIP_STATS', 'POTENCIADOR_PASEO', 'HUEVO'],
  'starter-packs': ['PAQUETE_INICIO'],
  'digimon-packs': ['PAQUETE_DIGIMON'],
  'resource-packs': ['PAQUETE_RECURSOS'],
  'farmer-packs': ['PAQUETE_GRANJERO'],
  'collector-packs': ['PAQUETE_COLECCIONISTA'],
};

@Component({
  selector: 'app-store',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './store.html',
  styleUrl: './store.css',
})
export class Store implements OnInit {
  private readonly authService = inject(AuthService);
  readonly shopService = inject(ShopService);
  private readonly toast = inject(ToastService);
  private readonly audioService = inject(AudioService);

  readonly currentUser = this.authService.currentUser;
  readonly activeSection = signal<string>('starter-packs');
  readonly activeResourceFilter = signal<string>('ALL');
  readonly confirmingProduct = signal<ShopItem | null>(null);
  readonly purchaseQuantity = signal<number>(1);
  readonly brokenImages = signal<Set<string>>(new Set());

  readonly tabs: StoreMenuOption[] = [
    { id: 'mega-offer', label: 'Mega Oferta' },
    { id: 'resources', label: 'Recursos' },
    { id: 'events', label: 'Tienda de eventos' },
  ];

  readonly categories: StoreMenuOption[] = [
    { id: 'starter-packs', label: 'Paquetes de inicio' },
    { id: 'digimon-packs', label: 'Paquetes de Digimon' },
    { id: 'resource-packs', label: 'Paquetes de recursos' },
    { id: 'farmer-packs', label: 'Paquetes de granjero' },
    { id: 'collector-packs', label: 'Paquetes de coleccionista' },
  ];

  readonly resourceFilters: StoreMenuOption[] = [
    { id: 'ALL', label: 'Todos' },
    { id: 'COMIDA', label: 'Comida' },
    { id: 'CURACION', label: 'Curación' },
    { id: 'CHIP_STATS', label: 'Chips' },
    { id: 'POTENCIADOR_PASEO', label: 'Paseo' },
    { id: 'HUEVO', label: 'Huevos' },
  ];

  readonly displayedProducts = computed(() => {
    const section = this.activeSection();
    const targetCategories = SECTION_CATEGORY_MAP[section];
    if (!targetCategories) return [];

    const items = this.shopService
      .items()
      .filter((item) => targetCategories.includes(item.category));

    if (section === 'resources') {
      const filter = this.activeResourceFilter();
      if (filter !== 'ALL') {
        return items.filter((item) => item.category === filter);
      }
    }

    return items;
  });

  readonly freeBalance = computed(
    () => this.shopService.balance()?.freeCurrency ?? this.currentUser()?.freeCurrency ?? '—'
  );

  readonly premiumBalance = computed(
    () => this.shopService.balance()?.premiumCurrency ?? this.currentUser()?.premiumCurrency ?? '—'
  );

  ngOnInit(): void {
    this.shopService.loadItems().subscribe({
      error: () => this.toast.error('Tienda', 'No se pudo cargar el catálogo de la tienda.'),
    });

    this.shopService.loadBalance().subscribe({
      error: () => this.toast.error('Tienda', 'No se pudo cargar el saldo de tu cuenta.'),
    });
  }

  selectSection(sectionId: string): void {
    this.activeSection.set(sectionId);
  }

  selectResourceFilter(filterId: string): void {
    this.activeResourceFilter.set(filterId);
  }

  markImageBroken(itemId: string): void {
    this.brokenImages.update((prev) => {
      const next = new Set(prev);
      next.add(itemId);
      return next;
    });
  }

  openBuyModal(product: ShopItem): void {
    this.confirmingProduct.set(product);
    this.purchaseQuantity.set(1);
  }

  closeBuyModal(): void {
    if (this.shopService.isBuying()) return;
    this.confirmingProduct.set(null);
  }

  changeQuantity(delta: number): void {
    const product = this.confirmingProduct();
    if (!product) return;
    const max = product.isStackable ? Math.min(99, product.maxStack) : 1;
    const next = Math.max(1, Math.min(max, this.purchaseQuantity() + delta));
    this.purchaseQuantity.set(next);
  }

  confirmPurchase(): void {
    const product = this.confirmingProduct();
    if (!product || this.shopService.isBuying()) return;

    const quantity = this.purchaseQuantity();
    this.shopService.buyItem({ itemId: product.itemId, quantity }).subscribe({
      next: (res) => {
        this.audioService.playSfx('success');
        const currencyLabel = res.currencyType === 'PREMIUM' ? 'Digirubíes' : 'Bits';
        this.toast.success(
          'Compra completada',
          `Has comprado ${product.name} por ${res.totalCost} ${currencyLabel}.`
        );
        this.confirmingProduct.set(null);
      },
      error: (err) => {
        this.audioService.playSfx('error');
        const msg = err?.error?.message || 'No se pudo completar la compra.';
        this.toast.error('Compra rechazada', msg);
      },
    });
  }
}
