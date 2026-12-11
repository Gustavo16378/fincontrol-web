import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PainelUsuarioService } from './painel-usuario.service';

describe('PainelUsuarioService', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca o painel do mes pedido', () => {
    TestBed.inject(PainelUsuarioService).buscar('2026-11').subscribe();

    const req = http.expectOne((r) => r.url === 'http://localhost:8080/meu-painel');
    expect(req.request.params.get('mes')).toBe('2026-11');
    req.flush({});
  });

  it('sem mes, deixa o back escolher o atual', () => {
    TestBed.inject(PainelUsuarioService).buscar().subscribe();

    const req = http.expectOne('http://localhost:8080/meu-painel');
    expect(req.request.params.has('mes')).toBe(false);
    req.flush({});
  });
});
