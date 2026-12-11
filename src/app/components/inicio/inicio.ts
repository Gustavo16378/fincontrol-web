import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { larguraDaBarra, tomDaMeta } from '../../models/meta.model';
import { PainelUsuario, tomDaVariacaoDespesa } from '../../models/painel-usuario.model';
import { PainelUsuarioService } from '../../services/painel-usuario.service';
import { mesAtual, nomeDoMes, rotuloCurtoDoMes } from '../../utils/mes';
import { SeletorMes } from '../compartilhado/seletor-mes/seletor-mes';
import { ColunaGrafico, GraficoColunas, SerieGrafico } from '../painel/grafico-colunas/grafico-colunas';

// Tela inicial do USER: o mes em numeros (RN01 saldo, RN03 projecao, RN04 variacao por categoria),
// a evolucao de 6 meses, as metas e os ultimos lancamentos. Todo calculo vem do back.
@Component({
  selector: 'app-inicio',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    GraficoColunas,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    RouterLink,
    SeletorMes,
  ],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio implements OnInit {
  private readonly painelService = inject(PainelUsuarioService);

  readonly mes = signal(mesAtual());
  readonly dados = signal<PainelUsuario | null>(null);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);

  readonly nomeMes = computed(() => nomeDoMes(this.mes()));
  readonly ehMesAtual = computed(() => this.mes() === mesAtual());
  readonly ehMesFuturo = computed(() => this.mes() > mesAtual());

  readonly tomMeta = tomDaMeta;
  readonly larguraMeta = larguraDaBarra;
  readonly tomVariacao = tomDaVariacaoDespesa;

  readonly serieDespesas: SerieGrafico[] = [{ nome: 'Despesas', cor: 'var(--color-danger)' }];
  readonly serieReceitas: SerieGrafico = { nome: 'Receitas', cor: 'var(--color-success)' };

  readonly colunasEvolucao = computed<ColunaGrafico[]>(() =>
    (this.dados()?.evolucao ?? []).map((mes) => ({
      ...rotuloCurtoDoMes(mes.mes),
      rotuloCompleto: nomeDoMes(mes.mes),
      semHistorico: false,
      valores: [mes.despesas],
      linha: mes.receitas,
    })),
  );

  // barras de categoria proporcionais a maior (a maior ocupa a largura toda)
  private readonly maiorGasto = computed(() =>
    Math.max(0, ...(this.dados()?.gastosPorCategoria ?? []).map((g) => g.total)),
  );

  readonly vazio = computed(() => {
    const d = this.dados();
    return !!d && d.receitas === 0 && d.despesas === 0 && d.ultimasTransacoes.length === 0;
  });

  // quanto da projecao ja foi gasto (barra do cartao de projecao)
  readonly usoDaProjecao = computed(() => {
    const d = this.dados();
    if (!d || d.projecaoDespesasFimMes <= 0) return 0;
    return Math.min(100, (d.despesas / d.projecaoDespesasFimMes) * 100);
  });

  ngOnInit(): void {
    this.carregar();
  }

  mudarMes(mes: string): void {
    this.mes.set(mes);
    this.carregar();
  }

  // ao trocar o mes, os numeros anteriores ficam (esmaecidos) ate os novos chegarem
  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.painelService.buscar(this.mes()).subscribe({
      next: (dados) => {
        this.dados.set(dados);
        this.carregando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.carregando.set(false);
        this.erro.set(
          error.status === 0 ? 'Sem conexão com o servidor.' : (error.error?.detail ?? 'Não foi possível carregar o resumo do mês.'),
        );
      },
    });
  }

  larguraCategoria(total: number): number {
    const maior = this.maiorGasto();
    return maior > 0 ? Math.max(2, (total / maior) * 100) : 0;
  }

  // +4,7% / -3,0%: o sinal vem escrito, a cor so reforca
  sinal(valor: number): string {
    return valor > 0 ? '+' : valor < 0 ? '−' : '';
  }

  abs(valor: number): number {
    return Math.abs(valor);
  }
}
