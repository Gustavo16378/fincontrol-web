import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { ASSINATURA_PENDENTE } from '../../../models/status-assinatura';
import { MinhaAssinatura as Assinatura } from '../../../models/assinatura.model';
import { Pagamento, tomDoPagamento } from '../../../models/pagamento.model';
import { RecursosPlano, percentualDeUso } from '../../../models/recursos-plano.model';
import { ConfirmacaoService } from '../../../services/confirmacao.service';
import { MeuPlanoService } from '../../../services/meu-plano.service';
import { MinhaAssinaturaService } from '../../../services/minha-assinatura.service';
import { ROTA_CATALOGO } from '../../../utils/plano-bloqueio';

// A assinatura do usuario logado: plano atual, uso do plano no mes (RN17), troca agendada,
// cancelamento e o historico de pagamentos (RN15/RN16)
@Component({
  selector: 'app-minha-assinatura',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatTableModule,
    RouterLink,
  ],
  templateUrl: './minha-assinatura.html',
  styleUrl: './minha-assinatura.css',
})
export class MinhaAssinatura implements OnInit {
  private readonly service = inject(MinhaAssinaturaService);
  private readonly meuPlano = inject(MeuPlanoService);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly snack = inject(MatSnackBar);

  readonly rotaCatalogo = ROTA_CATALOGO;
  readonly assinatura = signal<Assinatura | null>(null);
  readonly recursos = signal<RecursosPlano | null>(null);
  readonly carregando = signal(true);
  readonly erro = signal(false);
  readonly processando = signal(false);

  readonly colunasPagamento = ['data', 'plano', 'forma', 'valor', 'situacao'];
  readonly pagamentos = signal<Pagamento[]>([]);
  readonly totalPagamentos = signal(0);
  readonly paginaPagamentos = signal(0);
  readonly tamanhoPagina = signal(5);
  readonly carregandoPagamentos = signal(true);

  readonly tomPagamento = tomDoPagamento;
  readonly uso = percentualDeUso;

  readonly gratuito = computed(() => {
    const a = this.assinatura();
    return !!a && a.valor === 0 && !a.dataProximaCobranca;
  });
  readonly pendente = computed(() => this.assinatura()?.status.id === ASSINATURA_PENDENTE);
  // troca agendada para o Gratuito = cancelamento agendado
  readonly cancelamentoAgendado = computed(() => this.assinatura()?.trocaAgendada?.valor === 0);

  readonly modulos = computed(() => {
    const r = this.recursos();
    if (!r) return [];
    return [
      { nome: 'Recorrências automáticas', liberado: r.liberaRecorrencias },
      { nome: 'Simulador de IRPF', liberado: r.liberaFiscal },
      { nome: 'Exportação de dados', liberado: r.liberaExportacao },
    ];
  });

  ngOnInit(): void {
    this.carregar();
    this.carregarPagamentos();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(false);
    this.service.buscar().subscribe({
      next: (assinatura) => {
        this.assinatura.set(assinatura);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
    this.meuPlano.recursos().subscribe({
      next: (recursos) => this.recursos.set(recursos),
      error: () => this.recursos.set(null),
    });
  }

  carregarPagamentos(): void {
    this.carregandoPagamentos.set(true);
    this.service.pagamentos(this.paginaPagamentos(), this.tamanhoPagina()).subscribe({
      next: (pagina) => {
        this.pagamentos.set(pagina.items);
        this.totalPagamentos.set(pagina.totalItems);
        this.carregandoPagamentos.set(false);
      },
      error: () => this.carregandoPagamentos.set(false),
    });
  }

  mudarPagina(evento: PageEvent): void {
    this.paginaPagamentos.set(evento.pageIndex);
    this.tamanhoPagina.set(evento.pageSize);
    this.carregarPagamentos();
  }

  async desfazerTroca(): Promise<void> {
    const troca = this.assinatura()?.trocaAgendada;
    if (!troca) return;
    const ok = await this.confirmacao.confirmar({
      titulo: this.cancelamentoAgendado() ? 'Manter meu plano' : 'Desfazer troca agendada',
      mensagem: this.cancelamentoAgendado()
        ? 'O cancelamento agendado será desfeito e a assinatura continua renovando normalmente.'
        : `A troca para o ${troca.nomePlano} será desfeita. Você continua no plano atual.`,
      confirmar: this.cancelamentoAgendado() ? 'Manter plano' : 'Desfazer troca',
      icone: 'undo',
    });
    if (!ok) return;
    this.executar(this.service.desfazerTroca(), 'Pronto: a troca agendada foi desfeita.');
  }

  async cancelar(): Promise<void> {
    const a = this.assinatura();
    if (!a) return;
    const ok = await this.confirmacao.confirmar({
      titulo: 'Cancelar plano',
      mensagem: `Você continua com o ${a.nomePlano} até ${this.dataBr(a.dataProximaCobranca)}. Depois disso, a conta volta para o plano Gratuito e não há novas cobranças.`,
      confirmar: 'Cancelar plano',
      perigo: true,
      icone: 'cancel',
    });
    if (!ok) return;
    this.executar(this.service.cancelar(), 'Cancelamento agendado para a próxima cobrança.');
  }

  private executar(acao: ReturnType<MinhaAssinaturaService['desfazerTroca']>, sucesso: string): void {
    this.processando.set(true);
    acao.subscribe({
      next: () => {
        this.processando.set(false);
        this.avisar(sucesso);
        this.carregar();
      },
      error: (error: HttpErrorResponse) => {
        this.processando.set(false);
        this.avisar(error.error?.detail ?? 'Não foi possível concluir a operação.');
      },
    });
  }

  private dataBr(iso: string | null): string {
    if (!iso) return 'a próxima cobrança';
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  private avisar(mensagem: string): void {
    this.snack.open(mensagem, 'Ok', { duration: 4000, horizontalPosition: 'end', verticalPosition: 'top' });
  }
}
