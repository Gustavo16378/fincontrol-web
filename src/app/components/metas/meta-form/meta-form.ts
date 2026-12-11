import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Categoria } from '../../../models/categoria.model';
import { Meta, MetaRequest } from '../../../models/meta.model';
import { CategoriaService } from '../../../services/categoria.service';
import { ConfirmacaoService } from '../../../services/confirmacao.service';
import { MetaService } from '../../../services/meta.service';
import { aplicarErrosDaApi, limparErrosDaApi, mensagemDeErro } from '../../../utils/form-errors';
import { mesAtual, mesesEntre, nomeDoMes, somarMeses } from '../../../utils/mes';
import { avisarLimiteDoPlano, mensagemDeLimiteDoPlano } from '../../../utils/plano-bloqueio';

// id 2 = Despesa (enum TipoTransacao): meta so vale para categoria de despesa
const TIPO_DESPESA = 2;

@Component({
  selector: 'app-meta-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './meta-form.html',
})
export class MetaForm implements OnInit {
  private readonly metaService = inject(MetaService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);
  private readonly location = inject(Location);

  private readonly meta: Meta | undefined = this.route.snapshot.data['meta'];

  readonly form = inject(FormBuilder).group({
    idCategoria: [null as number | null, Validators.required],
    mes: [this.route.snapshot.queryParamMap.get('mes') ?? mesAtual(), Validators.required],
    valorLimite: [null as number | null, [Validators.required, Validators.min(0.01)]],
  });

  readonly categorias = signal<Categoria[]>([]);
  readonly salvando = signal(false);
  readonly nomeDoMes = nomeDoMes;
  readonly id = this.meta?.id ?? null;

  // 6 meses para tras e 12 para a frente (mais o mes da meta, se estiver fora)
  readonly meses = (() => {
    const atual = mesAtual();
    const lista = mesesEntre(somarMeses(atual, -6), somarMeses(atual, 12));
    const escolhido = this.form.controls.mes.value;
    if (escolhido && !lista.includes(escolhido)) lista.push(escolhido);
    return lista.sort();
  })();

  readonly fieldMessages: Record<string, Record<string, string>> = {
    idCategoria: { required: 'Escolha a categoria.' },
    mes: { required: 'Escolha o mês.' },
    valorLimite: { required: 'Informe o limite.', min: 'O limite precisa ser maior que zero.' },
  };

  ngOnInit(): void {
    if (this.meta) {
      this.form.patchValue({ idCategoria: this.meta.categoria.id, mes: this.meta.mes, valorLimite: this.meta.valorLimite });
    }

    this.categoriaService.findAll(0, 1000).subscribe({
      next: (pagina) =>
        this.categorias.set(
          pagina.items.filter(
            (c) => c.tipo?.id === TIPO_DESPESA && (c.ativa || c.id === this.meta?.categoria.id),
          ),
        ),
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
    const valores = this.form.getRawValue();
    const corpo: MetaRequest = {
      idCategoria: valores.idCategoria!,
      mes: valores.mes!,
      valorLimite: Number(valores.valorLimite),
    };

    this.salvando.set(true);
    const requisicao = this.id ? this.metaService.update(this.id, corpo) : this.metaService.create(corpo);
    requisicao.subscribe({
      next: () => {
        this.avisar(this.id ? 'Meta atualizada.' : 'Meta criada.');
        this.router.navigate(['/metas'], { queryParams: { mes: corpo.mes } });
      },
      error: (error: HttpErrorResponse) => {
        this.salvando.set(false);
        const limite = mensagemDeLimiteDoPlano(error);
        if (limite) {
          avisarLimiteDoPlano(this.snack, this.router, limite);
          return;
        }
        this.avisar(aplicarErrosDaApi(this.form, error, 'Erro ao salvar a meta.'));
      },
    });
  }

  async excluir(): Promise<void> {
    if (!this.meta) return;
    const ok = await this.confirmacao.confirmar({
      titulo: 'Excluir meta',
      mensagem: `A meta de ${this.meta.categoria.nome} em ${nomeDoMes(this.meta.mes)} será excluída.`,
      confirmar: 'Excluir',
      perigo: true,
      icone: 'delete',
    });
    if (!ok) return;
    this.metaService.delete(this.meta.id).subscribe({
      next: () => {
        this.avisar('Meta excluída.');
        this.router.navigate(['/metas'], { queryParams: { mes: this.meta?.mes } });
      },
      error: () => this.avisar('Não foi possível excluir a meta.'),
    });
  }

  voltar(): void {
    this.location.back();
  }

  private avisar(mensagem: string): void {
    this.snack.open(mensagem, 'Ok', { duration: 3000, horizontalPosition: 'end', verticalPosition: 'top' });
  }
}
