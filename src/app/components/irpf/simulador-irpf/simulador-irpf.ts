import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SimulacaoIrpf, SimulacaoIrpfRequest } from '../../../models/irpf.model';
import { IrpfService } from '../../../services/irpf.service';
import { MeuPlanoService } from '../../../services/meu-plano.service';
import { aplicarErrosDaApi, limparErrosDaApi, mensagemDeErro } from '../../../utils/form-errors';
import { mesAtual, mesesEntre, nomeDoMes, somarMeses } from '../../../utils/mes';
import { ehBloqueioDoPlano } from '../../../utils/plano-bloqueio';
import { BloqueioPlano } from '../../compartilhado/bloqueio-plano/bloqueio-plano';

type Estado = 'carregando' | 'bloqueado' | 'pronto';

// Simulador do IRPF mensal (RN10) com a tabela vigente cadastrada pelo admin: formulario a esquerda,
// resultado a direita. So nos planos com o modulo fiscal (RN17).
@Component({
  selector: 'app-simulador-irpf',
  imports: [
    BloqueioPlano,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSlideToggleModule,
  ],
  templateUrl: './simulador-irpf.html',
  styleUrl: './simulador-irpf.css',
})
export class SimuladorIrpf implements OnInit {
  private readonly irpfService = inject(IrpfService);
  private readonly meuPlano = inject(MeuPlanoService);

  readonly estado = signal<Estado>('carregando');
  readonly plano = signal<string | null>(null);
  readonly resultado = signal<SimulacaoIrpf | null>(null);
  readonly simulando = signal(false);
  readonly erroGeral = signal<string | null>(null);
  readonly nomeDoMes = nomeDoMes;
  readonly meses = mesesEntre(somarMeses(mesAtual(), -11), mesAtual()).reverse();

  readonly form = inject(FormBuilder).group({
    usarReceitasDoMes: [false],
    mes: [mesAtual()],
    rendaMensal: [null as number | null, [Validators.required, Validators.min(0)]],
    dependentes: [0, [Validators.required, Validators.min(0), Validators.max(20)]],
    outrasDeducoes: [0, [Validators.required, Validators.min(0)]],
  });

  readonly fieldMessages: Record<string, Record<string, string>> = {
    rendaMensal: { required: 'Informe a renda mensal.', min: 'A renda não pode ser negativa.' },
    dependentes: { required: 'Informe os dependentes.', min: 'Use 0 ou mais.', max: 'Use no máximo 20.' },
    outrasDeducoes: { required: 'Informe 0 se não houver.', min: 'Não pode ser negativo.' },
  };

  ngOnInit(): void {
    // com as receitas do mes, a renda vem do back: o campo fica desligado
    this.form.controls.usarReceitasDoMes.valueChanges.subscribe((usar) => {
      const renda = this.form.controls.rendaMensal;
      if (usar) renda.disable();
      else renda.enable();
    });

    this.meuPlano.recursos().subscribe({
      next: (recursos) => {
        this.plano.set(recursos.plano);
        this.estado.set(recursos.liberaFiscal ? 'pronto' : 'bloqueado');
      },
      // sem os recursos, mostra o formulario: o back decide na simulacao (403 vira o bloqueio)
      error: () => this.estado.set('pronto'),
    });
  }

  erro(campo: string): string | null {
    return mensagemDeErro(this.form.get(campo), this.fieldMessages[campo] ?? {});
  }

  simular(): void {
    limparErrosDaApi(this.form);
    this.erroGeral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const dados: SimulacaoIrpfRequest = {
      rendaMensal: v.usarReceitasDoMes ? null : Number(v.rendaMensal),
      dependentes: Number(v.dependentes ?? 0),
      outrasDeducoes: Number(v.outrasDeducoes ?? 0),
      usarReceitasDoMes: !!v.usarReceitasDoMes,
      mes: v.mes ?? mesAtual(),
    };

    this.simulando.set(true);
    this.irpfService.simular(dados).subscribe({
      next: (resultado) => {
        this.resultado.set(resultado);
        this.simulando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.simulando.set(false);
        if (ehBloqueioDoPlano(error)) {
          this.estado.set('bloqueado');
          return;
        }
        this.erroGeral.set(aplicarErrosDaApi(this.form, error, 'Não foi possível simular o imposto.'));
      },
    });
  }
}
