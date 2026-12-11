import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Categoria } from '../../../models/categoria.model';
import { ESCOPOS_TRANSACAO } from '../../../models/escopo-transacao';
import { Recorrencia, RecorrenciaRequest } from '../../../models/recorrencia.model';
import { TIPOS_TRANSACAO } from '../../../models/tipo-transacao';
import { CategoriaService } from '../../../services/categoria.service';
import { ConfirmacaoService } from '../../../services/confirmacao.service';
import { RecorrenciaService } from '../../../services/recorrencia.service';
import { deDataIso, paraDataIso } from '../../../utils/data';
import { aplicarErrosDaApi, limparErrosDaApi, mensagemDeErro } from '../../../utils/form-errors';
import { avisarLimiteDoPlano, ehBloqueioDoPlano } from '../../../utils/plano-bloqueio';

@Component({
  selector: 'app-recorrencia-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
  ],
  templateUrl: './recorrencia-form.html',
})
export class RecorrenciaForm implements OnInit {
  private readonly service = inject(RecorrenciaService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);
  private readonly location = inject(Location);

  private readonly recorrencia: Recorrencia | undefined = this.route.snapshot.data['recorrencia'];
  readonly id = this.recorrencia?.id ?? null;

  readonly tipos = TIPOS_TRANSACAO;
  readonly escopos = ESCOPOS_TRANSACAO;
  private readonly todasCategorias = signal<Categoria[]>([]);
  readonly salvando = signal(false);

  readonly form = inject(FormBuilder).group({
    descricao: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    valor: [null as number | null, [Validators.required, Validators.min(0.01)]],
    idTipo: [2 as number | null, Validators.required],
    idEscopo: [1 as number | null, Validators.required],
    idCategoria: [null as number | null, Validators.required],
    diaDoMes: [null as number | null, [Validators.required, Validators.min(1), Validators.max(31)]],
    dataInicio: [new Date() as Date | null, Validators.required],
    dataFim: [null as Date | null],
    ativa: [true],
  });

  private readonly idTipo = toSignal(this.form.controls.idTipo.valueChanges, {
    initialValue: this.form.controls.idTipo.value,
  });

  // so as categorias do tipo escolhido (o back confere de novo, no campo idCategoria)
  readonly categorias = computed(() =>
    this.todasCategorias().filter(
      (c) => c.tipo?.id === this.idTipo() && (c.ativa || c.id === this.recorrencia?.categoria.id),
    ),
  );

  readonly fieldMessages: Record<string, Record<string, string>> = {
    descricao: {
      required: 'Informe a descrição.',
      minlength: 'Use pelo menos 2 caracteres.',
      maxlength: 'Use no máximo 120 caracteres.',
    },
    valor: { required: 'Informe o valor.', min: 'O valor precisa ser maior que zero.' },
    idTipo: { required: 'Escolha o tipo.' },
    idEscopo: { required: 'Escolha o escopo.' },
    idCategoria: { required: 'Escolha a categoria.' },
    diaDoMes: { required: 'Informe o dia.', min: 'Use um dia de 1 a 31.', max: 'Use um dia de 1 a 31.' },
    dataInicio: { required: 'Informe a data de início.' },
  };

  ngOnInit(): void {
    const r = this.recorrencia;
    if (r) {
      this.form.patchValue({
        descricao: r.descricao,
        valor: r.valor,
        idTipo: r.tipo.id,
        idEscopo: r.escopo.id,
        idCategoria: r.categoria.id,
        diaDoMes: r.diaDoMes,
        dataInicio: deDataIso(r.dataInicio),
        dataFim: deDataIso(r.dataFim),
        ativa: r.ativa,
      });
    }

    // trocar o tipo limpa a categoria que nao e do novo tipo
    this.form.controls.idTipo.valueChanges.subscribe(() => {
      const idCategoria = this.form.controls.idCategoria.value;
      if (idCategoria && !this.categorias().some((c) => c.id === idCategoria)) {
        this.form.controls.idCategoria.setValue(null);
      }
    });

    this.categoriaService.findAll(0, 1000).subscribe({
      next: (pagina) => this.todasCategorias.set(pagina.items),
      error: (error: unknown) => console.error('Erro ao buscar categorias:', error),
    });
  }

  erro(campo: string): string | null {
    return mensagemDeErro(this.form.get(campo), this.fieldMessages[campo] ?? {});
  }

  salvar(): void {
    limparErrosDaApi(this.form);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const corpo: RecorrenciaRequest = {
      descricao: v.descricao!.trim(),
      valor: Number(v.valor),
      idTipo: v.idTipo!,
      idEscopo: v.idEscopo!,
      idCategoria: v.idCategoria!,
      diaDoMes: Number(v.diaDoMes),
      dataInicio: paraDataIso(v.dataInicio) as string,
      dataFim: paraDataIso(v.dataFim),
      ativa: !!v.ativa,
    };

    this.salvando.set(true);
    const requisicao = this.id ? this.service.update(this.id, corpo) : this.service.create(corpo);
    requisicao.subscribe({
      next: () => {
        this.avisar(this.id ? 'Recorrência atualizada.' : 'Recorrência criada.');
        this.router.navigate(['/recorrencias']);
      },
      error: (error: HttpErrorResponse) => {
        this.salvando.set(false);
        if (ehBloqueioDoPlano(error)) {
          avisarLimiteDoPlano(this.snack, this.router, error.error?.detail);
          return;
        }
        this.avisar(aplicarErrosDaApi(this.form, error, 'Erro ao salvar a recorrência.'));
      },
    });
  }

  async excluir(): Promise<void> {
    if (!this.recorrencia) return;
    const ok = await this.confirmacao.confirmar({
      titulo: 'Excluir recorrência',
      mensagem: `"${this.recorrencia.descricao}" deixa de gerar lançamentos. As transações já geradas continuam.`,
      confirmar: 'Excluir',
      perigo: true,
      icone: 'delete',
    });
    if (!ok) return;
    this.service.delete(this.recorrencia.id).subscribe({
      next: () => {
        this.avisar('Recorrência excluída.');
        this.router.navigate(['/recorrencias']);
      },
      error: () => this.avisar('Não foi possível excluir a recorrência.'),
    });
  }

  voltar(): void {
    this.location.back();
  }

  private avisar(mensagem: string): void {
    this.snack.open(mensagem, 'Ok', { duration: 3000, horizontalPosition: 'end', verticalPosition: 'top' });
  }
}
