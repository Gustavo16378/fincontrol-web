import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MetaService } from './meta.service';

describe('MetaService', () => {
  const API = 'http://localhost:8080/metas';
  let service: MetaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MetaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista as metas do mes', () => {
    service.listar('2026-12').subscribe();

    const req = http.expectOne((r) => r.url === API);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('mes')).toBe('2026-12');
    req.flush([]);
  });

  it('cria e altera com o corpo do contrato', () => {
    const corpo = { idCategoria: 2, mes: '2026-12', valorLimite: 1000 };
    service.create(corpo).subscribe();
    service.update(5, corpo).subscribe();

    const criar = http.expectOne((r) => r.method === 'POST' && r.url === API);
    expect(criar.request.body).toEqual(corpo);
    criar.flush({});
    const alterar = http.expectOne(`${API}/5`);
    expect(alterar.request.method).toBe('PUT');
    alterar.flush({});
  });

  it('exclui pelo id', () => {
    service.delete(5).subscribe();

    const req = http.expectOne(`${API}/5`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('copia as metas de um mes para outro', () => {
    service.copiar('2026-11', '2026-12').subscribe();

    const req = http.expectOne((r) => r.url === `${API}/copia`);
    expect(req.request.method).toBe('POST');
    expect(req.request.params.get('de')).toBe('2026-11');
    expect(req.request.params.get('para')).toBe('2026-12');
    req.flush([]);
  });
});
