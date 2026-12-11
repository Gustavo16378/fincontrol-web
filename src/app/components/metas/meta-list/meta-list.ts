import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  META_ALERTA,
  META_ESTOURADA,
  Meta,
  larguraDaBarra,
  restanteDaMeta,
  tomDaMeta,
} from '../../../models/meta.model';
import { ConfirmacaoService } from '../../../services/confirmacao.service';
import { MetaService } from '../../../services/meta.service';
import { mesAtual, nomeDoMes, somarMeses } from '../../../utils/mes';
import { avisarLimiteDoPlano, mensagemDeLimiteDoPlano } from '../../../utils/plano-bloqueio';
import { SeletorMes } from '../../compartilhado/seletor-mes/seletor-mes';

// Metas do mes (RN02): uma por categoria de despesa, com barra no semaforo (verde, amarelo, vermelho)
@Component({
  selector: 'app-meta-list',
  imports: [
    CurrencyPipe,
    DecimalPipe,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    RouterLink,
    SeletorMes,
  ],
  templateUrl: './meta-list.html',
  styleUrl: './meta-list.css',
})
export class MetaList implements OnInit {
  private readonly metaService = inject(MetaService);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly snack = inject(MatSnackBar);
  private readonly router = inject(Router);

  // o mes volta do formulario pela query string (?mes=2026-11)
  readonly mes = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('mes') ?? mesAtual());
  readonly metas = signal<Meta[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal(false);
  readonly copiando = signal(false);

  readonly nomeMes = computed(() => nomeDoMes(this.mes()));
  readonly nomeMesAnterior = computed(() => nomeDoMes(somarMeses(this.mes(), -1)));
  readonly tom = tomDaMeta;
  readonly largura = larguraDaBarra;
  readonly restante = restanteDaMeta;

  readonly resumo = computed(() => {
    const metas = this.metas();
    return {
      limite: metas.reduce((soma, m) => soma + m.valorLimite, 0),
      gasto: metas.reduce((soma, m) => soma + m.gasto, 0),
      alerta: metas.filter((m) => m.situacao.id === META_ALERTA).length,
      estouradas: metas.filter((m) => m.situacao.id === META_ESTOURADA).length,
    };
  });

  ngOnInit(): void {
    this.carregar();
  }

  mudarMes(mes: string): void {
    this.mes.set(mes);
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(false);
    this.metaService.listar(this.mes()).subscribe({
      next: (metas) => {
        this.metas.set(metas);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  copiarDoMesAnterior(): void {
    this.copiando.set(true);
    const antes = this.metas().length;
    this.metaService.copiar(somarMeses(this.mes(), -1), this.mes()).subscribe({
      next: (metas) => {
        this.copiando.set(false);
        this.metas.set(metas);
        const novas = metas.length - antes;
        this.avisar(
          novas > 0
            ? `${novas} ${novas === 1 ? 'meta copiada' : 'metas copiadas'} de ${this.nomeMesAnterior()}.`
            : `Nenhuma meta nova para copiar de ${this.nomeMesAnterior()}.`,
        );
      },
      error: (error: HttpErrorResponse) => {
        this.copiando.set(false);
        const limite = mensagemDeLimiteDoPlano(error);
        if (limite) avisarLimiteDoPlano(this.snack, this.router, limite);
        else this.avisar(error.error?.detail ?? 'Não foi possível copiar as metas.');
      },
    });
  }

  async excluir(meta: Meta): Promise<void> {
    const ok = await this.confirmacao.confirmar({
      titulo: 'Excluir meta',
      mensagem: `A meta de ${meta.categoria.nome} em ${this.nomeMes()} será excluída. As transações não mudam.`,
      confirmar: 'Excluir',
      perigo: true,
      icone: 'delete',
    });
    if (!ok) return;
    this.metaService.delete(meta.id).subscribe({
      next: () => {
        this.metas.update((lista) => lista.filter((m) => m.id !== meta.id));
        this.avisar('Meta excluída.');
      },
      error: () => this.avisar('Não foi possível excluir a meta.'),
    });
  }

  private avisar(mensagem: string): void {
    this.snack.open(mensagem, 'Ok', { duration: 3000, horizontalPosition: 'end', verticalPosition: 'top' });
  }
}
