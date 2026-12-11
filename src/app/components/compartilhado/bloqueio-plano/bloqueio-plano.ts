import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Plano } from '../../../models/plano.model';
import { ModuloPlano } from '../../../models/recursos-plano.model';
import { PlanoService } from '../../../services/plano.service';
import { ROTA_CATALOGO } from '../../../utils/plano-bloqueio';

// Estado da tela quando o plano do usuario nao libera o modulo (RN17): diz em quais planos ele
// existe (lidos do catalogo, nunca fixos no codigo) e leva ao catalogo.
@Component({
  selector: 'app-bloqueio-plano',
  imports: [MatButtonModule, MatIconModule, RouterLink],
  template: `
    <section class="bloqueio" aria-labelledby="bloqueio-titulo">
      <span class="icone" aria-hidden="true"><mat-icon>{{ icone() }}</mat-icon></span>
      <span class="label-caps selo"><mat-icon aria-hidden="true">lock</mat-icon> {{ rotuloPlanos() }}</span>
      <h2 id="bloqueio-titulo">{{ titulo() }}</h2>
      <p>{{ descricao() }}</p>
      @if (planoAtual(); as plano) {
        <p class="secundario">Seu plano atual é o <strong>{{ plano }}</strong>.</p>
      }
      <a matButton="filled" [routerLink]="rotaCatalogo">
        <mat-icon>workspace_premium</mat-icon>
        Ver planos
      </a>
    </section>
  `,
  styles: `
    .bloqueio {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      max-width: 560px;
      margin: 1rem auto;
      padding: 2.5rem 2rem;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      box-shadow: var(--shadow-sm);
      text-align: center;
    }
    .icone {
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      margin-bottom: 0.5rem;
      border-radius: 50%;
      background: var(--color-accent-soft);
      color: var(--color-accent-strong);
    }
    .icone mat-icon { width: 32px; height: 32px; font-size: 32px; }
    .selo {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.25rem 0.75rem;
      border-radius: var(--radius-full);
      background: var(--color-warning-soft);
      color: var(--color-text-primary);
    }
    .selo mat-icon { width: 14px; height: 14px; font-size: 14px; }
    h2 { margin: 0.25rem 0 0; font-size: 1.35rem; font-weight: 800; }
    p { margin: 0; max-width: 26rem; color: var(--color-text-secondary); line-height: 1.5; }
    a { margin-top: 1rem; }
  `,
})
export class BloqueioPlano implements OnInit {
  private readonly planoService = inject(PlanoService);

  readonly modulo = input.required<ModuloPlano>();
  readonly titulo = input.required<string>();
  readonly descricao = input.required<string>();
  readonly icone = input('lock');
  readonly planoAtual = input<string | null>(null);

  readonly rotaCatalogo = ROTA_CATALOGO;
  private readonly planosQueLiberam = signal<string[]>([]);

  readonly rotuloPlanos = computed(() => {
    const nomes = this.planosQueLiberam();
    if (nomes.length === 0) return 'Recurso de planos pagos';
    const lista = nomes.length === 1 ? nomes[0] : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
    return `Recurso do${nomes.length > 1 ? 's planos' : ' plano'} ${lista}`;
  });

  ngOnInit(): void {
    this.planoService.catalogo(0, 50).subscribe({
      next: (pagina) =>
        this.planosQueLiberam.set(
          pagina.items.map((item) => item.plano).filter((p) => this.libera(p)).map((p) => p.nome),
        ),
      // sem o catalogo, fica o texto generico
      error: () => this.planosQueLiberam.set([]),
    });
  }

  private libera(plano: Plano): boolean {
    switch (this.modulo()) {
      case 'recorrencias': return plano.liberaRecorrencias;
      case 'fiscal': return plano.liberaFiscal;
      case 'exportacao': return plano.liberaExportacao;
    }
  }
}
