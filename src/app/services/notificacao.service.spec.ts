import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NotificacaoService } from './notificacao.service';

describe('NotificacaoService', () => {
  const API = 'http://localhost:8080/notificacoes';
  let service: NotificacaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(NotificacaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista paginada com o filtro de nao lidas', () => {
    service.findAll(2, 5, true).subscribe();

    const req = http.expectOne((r) => r.url === API);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('5');
    expect(req.request.params.get('somenteNaoLidas')).toBe('true');
    req.flush({ items: [], page: 2, pageSize: 5, totalItems: 0, totalPages: 0 });
  });

  it('conta as nao lidas e guarda o total no signal', () => {
    let total = -1;
    service.contarNaoLidas().subscribe((t) => (total = t));

    http.expectOne(`${API}/nao-lidas`).flush({ total: 3 });
    expect(total).toBe(3);
    expect(service.naoLidas()).toBe(3);
  });

  it('marca uma como lida (PATCH) e desconta do total', () => {
    service.naoLidas.set(2);
    service.marcarComoLida(7).subscribe();

    const req = http.expectOne(`${API}/7/leitura`);
    expect(req.request.method).toBe('PATCH');
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(service.naoLidas()).toBe(1);
  });

  it('marca todas como lidas e zera o total', () => {
    service.naoLidas.set(4);
    service.marcarTodasComoLidas().subscribe();

    const req = http.expectOne(`${API}/leitura`);
    expect(req.request.method).toBe('PATCH');
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(service.naoLidas()).toBe(0);
  });
});
