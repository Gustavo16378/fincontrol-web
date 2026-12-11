import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { TOKEN_USER, entrarComo } from './testing/sessao-falsa';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the brand in the sidebar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.marca-nome')?.textContent).toContain('FinControl');
  });

  // o sino do usuario conta as nao lidas ao abrir: responde para a tela ficar estavel
  function responderSino(): void {
    TestBed.inject(HttpTestingController)
      .match((r) => r.url.endsWith('/notificacoes/nao-lidas'))
      .forEach((req) => req.flush({ total: 2 }));
  }

  it('mostra o catalogo de planos no menu do usuario', async () => {
    entrarComo(TOKEN_USER);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    responderSino();
    await fixture.whenStable();

    const link = (fixture.nativeElement as HTMLElement).querySelector('a[href="/planos/catalogo"]');
    expect(link?.textContent).toContain('Catálogo de planos');
  });

  it('mostra o link do perfil para quem esta logado', async () => {
    entrarComo(TOKEN_USER);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    responderSino();
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('a[href="/perfil"]')).not.toBeNull();
  });

  it('menu do usuario comeca pelo Inicio e tem as telas da area do cliente', async () => {
    entrarComo(TOKEN_USER);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    responderSino();
    await fixture.whenStable();

    const links = [...(fixture.nativeElement as HTMLElement).querySelectorAll('#nav-operacional ~ a')]
      .map((a) => a.getAttribute('href'));
    expect(links).toEqual([
      '/inicio', '/transacoes', '/categorias', '/metas', '/recorrencias', '/contatos', '/irpf',
      '/minha-assinatura', '/planos/catalogo',
    ]);
  });

  it('mostra o sino com o total de nao lidas para o usuario', async () => {
    entrarComo(TOKEN_USER);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    responderSino();
    await fixture.whenStable();

    const sino = (fixture.nativeElement as HTMLElement).querySelector('app-notificacao-sino button');
    expect(sino?.getAttribute('aria-label')).toBe('Notificações: 2 não lidas');
  });
});
