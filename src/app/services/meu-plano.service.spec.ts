import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MeuPlanoService } from './meu-plano.service';

describe('MeuPlanoService', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca os recursos do plano do usuario logado', () => {
    let plano = '';
    TestBed.inject(MeuPlanoService).recursos().subscribe((r) => (plano = r.plano));

    const req = http.expectOne('http://localhost:8080/meu-plano/recursos');
    expect(req.request.method).toBe('GET');
    req.flush({ plano: 'Gratuito', limiteTransacoes: 50, transacoesNoMes: 12, limiteMetas: 1, metasNoMes: 0,
      liberaRecorrencias: false, liberaFiscal: false, liberaExportacao: false });
    expect(plano).toBe('Gratuito');
  });
});
