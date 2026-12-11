import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Notificacao, tempoDesde, visualDaNotificacao } from '../../../models/notificacao.model';
import { NotificacaoService } from '../../../services/notificacao.service';

// Todas as notificacoes do usuario, mais novas primeiro, com o filtro "so nao lidas"
@Component({
  selector: 'app-notificacao-list',
  imports: [DatePipe, MatButtonModule, MatIconModule, MatPaginatorModule, MatProgressSpinnerModule, MatSlideToggleModule],
  templateUrl: './notificacao-list.html',
  styleUrl: './notificacao-list.css',
})
export class NotificacaoList implements OnInit {
  private readonly service = inject(NotificacaoService);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);

  readonly itens = signal<Notificacao[]>([]);
  readonly totalItems = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly somenteNaoLidas = signal(false);
  readonly carregando = signal(true);
  readonly erro = signal(false);
  readonly naoLidas = this.service.naoLidas;
  readonly visual = visualDaNotificacao;
  readonly tempo = tempoDesde;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(false);
    this.service.findAll(this.pageIndex(), this.pageSize(), this.somenteNaoLidas()).subscribe({
      next: (pagina) => {
        this.itens.set(pagina.items);
        this.totalItems.set(pagina.totalItems);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  filtrar(somenteNaoLidas: boolean): void {
    this.somenteNaoLidas.set(somenteNaoLidas);
    this.pageIndex.set(0);
    this.carregar();
  }

  mudarPagina(evento: PageEvent): void {
    this.pageIndex.set(evento.pageIndex);
    this.pageSize.set(evento.pageSize);
    this.carregar();
  }

  abrir(notificacao: Notificacao): void {
    if (!notificacao.lida) this.marcarComoLida(notificacao);
    if (notificacao.link) this.router.navigateByUrl(notificacao.link);
  }

  marcarComoLida(notificacao: Notificacao): void {
    this.service.marcarComoLida(notificacao.id).subscribe({
      next: () => {
        // no filtro "so nao lidas", a lida sai da lista
        if (this.somenteNaoLidas()) this.carregar();
        else this.itens.update((lista) => lista.map((n) => (n.id === notificacao.id ? { ...n, lida: true } : n)));
      },
      error: () => this.avisar('Não foi possível marcar a notificação como lida.'),
    });
  }

  marcarTodas(): void {
    this.service.marcarTodasComoLidas().subscribe({
      next: () => {
        this.avisar('Todas as notificações foram marcadas como lidas.');
        this.carregar();
      },
      error: () => this.avisar('Não foi possível marcar as notificações.'),
    });
  }

  private avisar(mensagem: string): void {
    this.snack.open(mensagem, 'Ok', { duration: 3000, horizontalPosition: 'end', verticalPosition: 'top' });
  }
}
