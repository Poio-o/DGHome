import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TradeService } from './trade.service';
import { environment } from '../../../environments/environment';
import type { PendingTradesResponse, TradeOfferView } from '../models/trade.models';

describe('TradeService', () => {
  let service: TradeService;
  let httpMock: HttpTestingController;

  const sampleTrade: TradeOfferView = {
    id: 'trade_1',
    status: 'PENDING',
    tradeType: 'WEB',
    createdAt: '2026-12-10T10:00:00.000Z',
    completedAt: null,
    senderUser: { id: 'u1', username: 'tai' },
    receiverUser: { id: 'u2', username: 'matt' },
    senderDigimon: null,
    receiverDigimon: null,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TradeService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TradeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe cargar las ofertas pendientes y el contador mensual', () => {
    const mockRes: PendingTradesResponse = {
      monthlyWebTradesLeft: 2,
      monthlyWebTradesLimit: 3,
      incoming: [sampleTrade],
      outgoing: [],
      history: [],
    };

    service.loadPendingTrades().subscribe((res) => {
      expect(res.monthlyWebTradesLeft).toBe(2);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/trades/pending`);
    expect(req.request.method).toBe('GET');
    req.flush({ status: 'success', data: mockRes });

    expect(service.monthlyWebTradesLeft()).toBe(2);
    expect(service.incoming().length).toBe(1);
    expect(service.isLoading()).toBe(false);
  });

  it('debe aceptar una oferta y actualizar el cupo mensual restante', () => {
    service.incoming.set([sampleTrade]);

    service.acceptTrade('trade_1').subscribe((res) => {
      expect(res.monthlyWebTradesLeft).toBe(1);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/trades/accept`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ tradeId: 'trade_1' });
    req.flush({
      status: 'success',
      data: {
        trade: { ...sampleTrade, status: 'ACCEPTED' },
        monthlyWebTradesLeft: 1,
      },
    });

    expect(service.monthlyWebTradesLeft()).toBe(1);
    expect(service.incoming().length).toBe(0);
    expect(service.history()[0].status).toBe('ACCEPTED');
  });

  it('debe rechazar o cancelar una oferta y moverla al historial', () => {
    service.incoming.set([sampleTrade]);

    service.rejectTrade('trade_1').subscribe((trade) => {
      expect(trade.status).toBe('REJECTED');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/trades/reject`);
    expect(req.request.method).toBe('POST');
    req.flush({
      status: 'success',
      data: { ...sampleTrade, status: 'REJECTED' },
    });

    expect(service.incoming().length).toBe(0);
    expect(service.history()[0].status).toBe('REJECTED');
  });
});
