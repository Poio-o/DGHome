import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ShopService } from './shop.service';
import { environment } from '../../../environments/environment';
import type { BuyItemResponse, ShopItem, UserBalance } from '../models/shop.models';

describe('ShopService', () => {
  let service: ShopService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ShopService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ShopService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe cargar el catalogo de productos en el signal items', () => {
    const mockItems: ShopItem[] = [
      {
        itemId: 'meat_giant',
        name: 'Carne Gigante',
        category: 'COMIDA',
        description: 'Carne jugosa',
        iconUrl: '',
        isStackable: true,
        maxStack: 99,
        usablePlatform: 'AMBAS',
        price: 100,
        currencyType: 'FREE',
        bundleItems: null,
      },
    ];

    service.loadItems().subscribe((items) => {
      expect(items.length).toBe(1);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/shop/items`);
    expect(req.request.method).toBe('GET');
    req.flush({ status: 'success', data: mockItems });

    expect(service.items()).toEqual(mockItems);
    expect(service.isLoading()).toBe(false);
  });

  it('debe cargar el saldo de Bits y Digirubies del usuario', () => {
    const mockBalance: UserBalance = { freeCurrency: 500, premiumCurrency: 250 };

    service.loadBalance().subscribe((bal) => {
      expect(bal).toEqual(mockBalance);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/users/balance`);
    expect(req.request.method).toBe('GET');
    req.flush({ status: 'success', data: mockBalance });

    expect(service.balance()).toEqual(mockBalance);
  });

  it('debe enviar la compra y actualizar el saldo automaticamente', () => {
    const mockResponse: BuyItemResponse = {
      purchasedItemId: 'meat_giant',
      quantity: 2,
      currencyType: 'FREE',
      totalCost: 200,
      balance: { freeCurrency: 300, premiumCurrency: 250 },
      grantedItems: [{ itemId: 'meat_giant', quantityAdded: 2, newTotalQuantity: 2 }],
    };

    service.buyItem({ itemId: 'meat_giant', quantity: 2 }).subscribe((res) => {
      expect(res.totalCost).toBe(200);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/shop/buy`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ itemId: 'meat_giant', quantity: 2 });
    req.flush({ status: 'success', message: 'Compra realizada correctamente', data: mockResponse });

    expect(service.balance()).toEqual({ freeCurrency: 300, premiumCurrency: 250 });
    expect(service.isBuying()).toBe(false);
  });
});
