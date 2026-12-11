import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Recorrencia } from '../../../models/recorrencia.model';
import { ConfirmacaoService } from '../../../services/confirmacao.service';
import { MeuPlanoService } from '../../../services/meu-plano.service';
import { RecorrenciaService } from '../../../services/recorrencia.service';
import { ehBloqueioDoPlano } from '../../../utils/plano-bloqueio';
import { BloqueioPlano } from '../../compartilhado/bloqueio-plano/bloqueio-plano';

type Estado = 'carregando' | 'bloqueado' | 'erro' | 'pronto';

// Lancamentos que se repetem todo mes. So nos planos que liberam recorrencias (RN17): a tela confere
// os recursos do plano antes e tambem trata o 403 do back.
@Component({
  selector: 'app-recorrencia-list',
  imports: [
    BloqueioPlano,
    CurrencyPipe,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatTooltipModule,
    RouterLink,
  ],
  templateUrl: './recorrencia-list.html',
  styleUrl: './recorrencia-list.css',
})
export class RecorrenciaList implements OnInit {
  private readonly service = inject(RecorrenciaService);
  private readonly meuPlano = inject(MeuPlanoService);
  private readonly confirmacao = inject(ConfirmacaoService);
  private readonly snack = inject(MatSnackBar);

  readonly colunas = ['descricao', 'valor', 'categoria', 'dia', 'proxima', 'situacao', 'acao'];
  readonly estado = signal<Estado>('carregando');
  readonly plano = signal<string | null>(null);
  readonly itens = signal<Recorrencia[]>([]);
  readonly totalItems = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly gerando = signal(false);

  ngOnInit(): void {
    this.meuPlano.recursos().subscribe({
      next: (recursos) => {
        this.plano.set(recursos.plano);
        if (recursos.liberaRecorrencias) this.carregar();
        else this.estado.set('bloqueado');
      },
      // sem os recursos, tenta a lista: o back decide (403 vira o bloqueio)
      error: () => this.carregar(),
    });
  }

  carregar(): void {
    if (this.estado() !== 'pronto') this.estado.set('carregando');
    this.service.findAll(this.pageIndex(), this.pageSize()).subscribe({
      next: (pagina) => {
        this.itens.set(pagina.items);
        this.totalItems.set(pagina.totalItems);
        this.estado.set('pronto');
      },
      error: (error: HttpErrorResponse) => this.estado.set(ehBloqueioDoPlano(error) ? 'bloqueado' : 'erro'),
    });
  }

  mudarPagina(evento: PageEvent): void {
    this.pageIndex.set(evento.pageIndex);
    this.pageSize.set(evento.pageSize);
    this.carregar();
  }

  gerarPendentes(): void {
    this.gerando.set(true);
    this.service.gerarPendentes().subscribe({
      next: ({ geradas }) => {
        this.gerando.set(false);
        this.avisar(
          geradas === 0
            ? 'Tudo em dia: nenhum lançamento pendente.'
            : `${geradas} ${geradas === 1 ? 'lançamento gerado' : 'lançamentos gerados'} nas transações.`,
        );
        this.carregar();
      },
      error: (error: HttpErrorResponse) => {
        this.gerando.set(false);
        if (ehBloqueioDoPlano(error)) this.estado.set('bloqueado');
        else this.avisar(error.error?.detail ?? 'Não foi possível gerar os lançamentos.');
      },
    });
  }

  async excluir(recorrencia: Recorrencia): Promise<void> {
    const ok = await this.confirmacao.confirmar({
      titulo: 'Excluir recorrência',
      mensagem: `"${recorrencia.descricao}" deixa de gerar lançamentos. As transações já geradas continuam nas suas transações.`,
      confirmar: 'Excluir',
      perigo: true,
      icone: 'delete',
    });
    if (!ok) return;
    this.service.delete(recorrencia.id).subscribe({
      next: () => {
        this.avisar('Recorrência excluída.');
        this.carregar();
      },
      error: () => this.avisar('Não foi possível excluir a recorrência.'),
    });
  }

  private avisar(mensagem: string): void {
    this.snack.open(mensagem, 'Ok', { duration: 4000, horizontalPosition: 'end', verticalPosition: 'top' });
  }
}
