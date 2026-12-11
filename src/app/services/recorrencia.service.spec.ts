import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RecorrenciaService } from './recorrencia.service';

describe('RecorrenciaService', () => {
  const API = 'http://localhost:8080/recorrencias';
  let service: RecorrenciaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(RecorrenciaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista paginada', () => {
    service.findAll(1, 20).subscribe();

    const req = http.expectOne((r) => r.url === API);
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('pageSize')).toBe('20');
    req.flush({ items: [], page: 1, pageSize: 20, totalItems: 0, totalPages: 0 });
  });

  it('cria com os ids dos enums e da categoria', () => {
    const corpo = {
      descricao: 'Aluguel',
      valor: 1500,
      idTipo: 2,
      idEscopo: 1,
      idCategoria: 4,
      diaDoMes: 10,
      dataInicio: '2026-07-01',
      dataFim: null,
      ativa: true,
    };
    service.create(corpo).subscribe();

    const req = http.expectOne(API);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(corpo);
    req.flush({});
  });

  it('gera os lancamentos pendentes e devolve o total', () => {
    let geradas = -1;
    service.gerarPendentes().subscribe((r) => (geradas = r.geradas));

    const req = http.expectOne(`${API}/geracao`);
    expect(req.request.method).toBe('POST');
    req.flush({ geradas: 3 });
    expect(geradas).toBe(3);
  });
});
