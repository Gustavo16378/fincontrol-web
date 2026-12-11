import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EMPTY, catchError, filter, interval, merge, startWith, switchMap } from 'rxjs';
import { Notificacao, tempoDesde, visualDaNotificacao } from '../../../models/notificacao.model';
import { NotificacaoService } from '../../../services/notificacao.service';

// o total de nao lidas e atualizado a cada 30 s e a cada navegacao
const INTERVALO_MS = 30_000;

// Sino do topo (so para a role USER): badge com as nao lidas e menu com as 5 mais recentes
@Component({
  selector: 'app-notificacao-sino',
  imports: [MatBadgeModule, MatButtonModule, MatIconModule, MatMenuModule, MatProgressSpinnerModule, RouterLink],
  templateUrl: './notificacao-sino.html',
  styleUrl: './notificacao-sino.css',
})
export class NotificacaoSino implements OnInit {
  private readonly service = inject(NotificacaoService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly total = this.service.naoLidas;
  readonly recentes = signal<Notificacao[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal(false);
  readonly visual = visualDaNotificacao;
  readonly tempo = tempoDesde;

  ngOnInit(): void {
    merge(
      interval(INTERVALO_MS).pipe(startWith(0)),
      this.router.events.pipe(filter((e) => e instanceof NavigationEnd)),
    )
      .pipe(
        // API fora do ar: o badge fica com o ultimo total conhecido
        switchMap(() => this.service.contarNaoLidas().pipe(catchError(() => EMPTY))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  // ao abrir o menu, busca as 5 mais recentes (lidas ou nao)
  carregarRecentes(): void {
    this.carregando.set(true);
    this.erro.set(false);
    this.service.findAll(0, 5).subscribe({
      next: (pagina) => {
        this.recentes.set(pagina.items);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  abrir(notificacao: Notificacao): void {
    if (!notificacao.lida) {
      this.service.marcarComoLida(notificacao.id).subscribe({ error: () => undefined });
    }
    if (notificacao.link) this.router.navigateByUrl(notificacao.link);
  }

  marcarTodas(evento: Event): void {
    // o menu continua aberto: a pessoa ve os itens perderem o destaque
    evento.stopPropagation();
    this.service.marcarTodasComoLidas().subscribe({
      next: () => this.recentes.update((lista) => lista.map((n) => ({ ...n, lida: true }))),
      error: () => undefined,
    });
  }
}
