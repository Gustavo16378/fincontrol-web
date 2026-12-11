import { BreakpointObserver } from '@angular/cdk/layout';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { Subject, catchError, debounceTime, map, of, switchMap, tap } from 'rxjs';
import { ApiProblem } from '../../../models/api-problem.model';
import {
  CupomValidado,
  EFEITO_AGENDADO,
  EFEITO_DESFAZ_AGENDAMENTO,
  EFEITO_IMEDIATO,
  MinhaAssinatura,
  MinhaTrocaResultado,
  TrocaPlanoRequest,
} from '../../../models/assinatura.model';
import { FORMA_PAGAMENTO_NENHUMA } from '../../../models/forma-pagamento';
import { ItemCatalogoPlano, economiaAnual, modulosDoPlano, precoComDesconto } from '../../../models/plano.model';
import { ASSINATURA_PENDENTE } from '../../../models/status-assinatura';
import { MinhaAssinaturaService } from '../../../services/minha-assinatura.service';
import { NotificacaoService } from '../../../services/notificacao.service';
import { avisarLimiteDoPlano, mensagemDeLimiteDoPlano } from '../../../utils/plano-bloqueio';
import { FORMA_CARTAO, FORMA_PIX, PagamentoSimulado } from '../pagamento-simulado/pagamento-simulado';

const MENSAL = 1;
const ANUAL = 2;

type Previa = { resultado: MinhaTrocaResultado; erro: null } | { resultado: null; erro: string };

// Checkout do cliente em 3 passos: resumo (periodicidade, cupom e o efeito da troca calculado pelo
// back, RN16), pagamento simulado e confirmacao. So o idFormaPagamento vai para o back.
@Component({
  selector: 'app-checkout',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatStepperModule,
    PagamentoSimulado,
  ],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  private readonly service = inject(MinhaAssinaturaService);
  private readonly notificacoes = inject(NotificacaoService);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);

  private readonly stepper = viewChild.required(MatStepper);
  private readonly pagamento = viewChild(PagamentoSimulado);

  readonly item: ItemCatalogoPlano = inject(ActivatedRoute).snapshot.data['item'];
  readonly plano = this.item.plano;
  readonly modulos = modulosDoPlano(this.plano);
  readonly economia = economiaAnual(this.plano);
  readonly MENSAL = MENSAL;
  readonly ANUAL = ANUAL;
  readonly EFEITO_IMEDIATO = EFEITO_IMEDIATO;
  readonly EFEITO_AGENDADO = EFEITO_AGENDADO;
  readonly EFEITO_DESFAZ = EFEITO_DESFAZ_AGENDAMENTO;

  readonly vertical = toSignal(
    inject(BreakpointObserver).observe('(max-width: 760px)').pipe(map((estado) => estado.matches)),
    { initialValue: false },
  );

  readonly assinatura = signal<MinhaAssinatura | null>(null);
  readonly periodicidade = signal(this.plano.precoAnual > 0 ? ANUAL : MENSAL);
  readonly forma = signal(FORMA_PIX);

  readonly codigoCupom = new FormControl('', { nonNullable: true });
  readonly cupom = signal<CupomValidado | null>(null);
  readonly erroCupom = signal<string | null>(null);
  readonly validandoCupom = signal(false);

  readonly previa = signal<Previa | null>(null);
  readonly calculando = signal(false);
  readonly confirmando = signal(false);
  readonly erroConfirmacao = signal<string | null>(null);
  readonly resultado = signal<MinhaTrocaResultado | null>(null);

  readonly precoBase = computed(() => (this.periodicidade() === ANUAL ? this.plano.precoAnual : this.plano.precoMensal));
  readonly precoFinal = computed(() => precoComDesconto(this.precoBase(), this.cupom()?.percentualDesconto));
  readonly semCusto = computed(() => this.precoFinal() === 0);
  readonly efeito = computed(() => this.previa()?.resultado?.efeito.id ?? null);
  // o que sera cobrado hoje (a previa do back manda; sem ela, nada)
  readonly cobradoAgora = computed(() => this.previa()?.resultado?.valorCobradoAgora ?? 0);
  readonly referencia = computed(() => `${this.plano.id}-${this.periodicidade()}-${this.cupom()?.codigo ?? ''}`);
  readonly pagamentoRecusado = computed(() => this.resultado()?.assinatura.status.id === ASSINATURA_PENDENTE);

  readonly rotuloConfirmar = computed(() => {
    if (this.efeito() === EFEITO_AGENDADO) return 'Agendar troca';
    if (this.cobradoAgora() > 0) return 'Pagar e assinar';
    return 'Confirmar assinatura';
  });

  private readonly pedidosDePrevia = new Subject<void>();

  ngOnInit(): void {
    this.pedidosDePrevia
      .pipe(
        tap(() => this.calculando.set(true)),
        debounceTime(150),
        switchMap(() =>
          this.service.simularTroca(this.corpo(FORMA_PIX)).pipe(
            map((resultado): Previa => ({ resultado, erro: null })),
            catchError((error: HttpErrorResponse) => of<Previa>({ resultado: null, erro: this.mensagem(error) })),
          ),
        ),
      )
      .subscribe((previa) => {
        this.previa.set(previa);
        this.calculando.set(false);
      });

    this.service.buscar().subscribe({
      next: (assinatura) => {
        this.assinatura.set(assinatura);
        // mantem a forma que a pessoa ja usa (se houver)
        if (assinatura.formaPagamento.id !== FORMA_PAGAMENTO_NENHUMA) this.forma.set(assinatura.formaPagamento.id);
      },
      error: () => this.assinatura.set(null),
    });
    this.pedidosDePrevia.next();
  }

  escolherPeriodicidade(id: number): void {
    if (id === this.periodicidade()) return;
    this.periodicidade.set(id);
    this.pedidosDePrevia.next();
  }

  aplicarCupom(): void {
    const codigo = this.codigoCupom.value.trim().toUpperCase();
    if (!codigo) return;
    this.validandoCupom.set(true);
    this.erroCupom.set(null);
    this.service.validarCupom(codigo, this.plano.id).subscribe({
      next: (cupom) => {
        this.validandoCupom.set(false);
        this.cupom.set(cupom);
        this.codigoCupom.setValue('');
        this.pedidosDePrevia.next();
      },
      error: (error: HttpErrorResponse) => {
        this.validandoCupom.set(false);
        const problem = error.error as ApiProblem | null;
        this.erroCupom.set(
          problem?.errors?.find((e) => e.field === 'codigoCupom')?.message ?? problem?.detail ?? 'Não foi possível validar o cupom.',
        );
      },
    });
  }

  removerCupom(): void {
    this.cupom.set(null);
    this.pedidosDePrevia.next();
  }

  irParaPagamento(): void {
    if (!this.previa()?.resultado) return;
    this.stepper().next();
  }

  confirmar(): void {
    this.erroConfirmacao.set(null);
    if (!this.semCusto() && this.pagamento() && !this.pagamento()!.valido()) return;

    this.confirmando.set(true);
    const forma = this.semCusto() ? FORMA_PAGAMENTO_NENHUMA : this.forma();
    this.service.trocarPlano(this.corpo(forma)).subscribe({
      next: (resultado) => {
        this.confirmando.set(false);
        this.resultado.set(resultado);
        // o passo 2 so fica completo depois do resultado: espera o stepper ver isso
        setTimeout(() => this.stepper().next());
        this.notificacoes.contarNaoLidas().subscribe({ error: () => undefined });
      },
      error: (error: HttpErrorResponse) => {
        this.confirmando.set(false);
        const limite = mensagemDeLimiteDoPlano(error);
        if (limite) avisarLimiteDoPlano(this.snack, this.router, limite);
        this.erroConfirmacao.set(this.mensagem(error));
      },
    });
  }

  ehCartao(): boolean {
    return this.forma() === FORMA_CARTAO;
  }

  private corpo(idFormaPagamento: number): TrocaPlanoRequest {
    return {
      idPlano: this.plano.id,
      idPeriodicidade: this.periodicidade(),
      idCupom: this.cupom()?.id ?? null,
      idFormaPagamento: this.semCusto() ? FORMA_PAGAMENTO_NENHUMA : idFormaPagamento,
    };
  }

  private mensagem(error: HttpErrorResponse): string {
    if (error.status === 0) return 'Sem conexão com o servidor.';
    const problem = error.error as ApiProblem | null;
    return problem?.errors?.[0]?.message ?? problem?.detail ?? 'Não foi possível calcular a assinatura.';
  }
}
