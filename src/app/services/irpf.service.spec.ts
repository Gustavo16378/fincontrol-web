import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IrpfService } from './irpf.service';

describe('IrpfService', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envia a simulacao com o corpo do contrato', () => {
    const dados = { rendaMensal: 6500, dependentes: 1, outrasDeducoes: 0, usarReceitasDoMes: false, mes: '2026-12' };
    TestBed.inject(IrpfService).simular(dados).subscribe();

    const req = http.expectOne('http://localhost:8080/irpf/simulacao');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dados);
    req.flush({});
  });
});
