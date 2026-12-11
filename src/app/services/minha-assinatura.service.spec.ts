import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MinhaAssinaturaService } from './minha-assinatura.service';

describe('MinhaAssinaturaService', () => {
  const API = 'http://localhost:8080/minha-assinatura';
  let service: MinhaAssinaturaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MinhaAssinaturaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca a assinatura do usuario logado', () => {
    service.buscar().subscribe();
    expect(http.expectOne(API).request.method).toBe('GET');
  });

  it('valida o cupom para o plano escolhido', () => {
    service.validarCupom(' BEMVINDO10 ', 3).subscribe();

    const req = http.expectOne((r) => r.url === `${API}/cupons/BEMVINDO10`);
    expect(req.request.params.get('idPlano')).toBe('3');
    req.flush({ id: 1, codigo: 'BEMVINDO10', percentualDesconto: 10 });
  });

  it('simula e confirma a troca com o mesmo corpo', () => {
    const troca = { idPlano: 3, idPeriodicidade: 2, idCupom: null, idFormaPagamento: 1 };
    service.simularTroca(troca).subscribe();
    service.trocarPlano(troca).subscribe();

    const simulacao = http.expectOne(`${API}/troca/simulacao`);
    expect(simulacao.request.method).toBe('POST');
    expect(simulacao.request.body).toEqual(troca);
    simulacao.flush({});
    const confirmacao = http.expectOne(`${API}/troca`);
    expect(confirmacao.request.method).toBe('POST');
    confirmacao.flush({});
  });

  it('desfaz a troca agendada e cancela o plano', () => {
    service.desfazerTroca().subscribe();
    service.cancelar().subscribe();

    expect(http.expectOne((r) => r.method === 'DELETE' && r.url === `${API}/troca`)).toBeTruthy();
    expect(http.expectOne(`${API}/cancelamento`).request.method).toBe('POST');
  });

  it('lista os pagamentos paginados', () => {
    service.pagamentos(0, 5).subscribe();

    const req = http.expectOne((r) => r.url === `${API}/pagamentos`);
    expect(req.request.params.get('pageSize')).toBe('5');
    req.flush({ items: [], page: 0, pageSize: 5, totalItems: 0, totalPages: 0 });
  });
});
