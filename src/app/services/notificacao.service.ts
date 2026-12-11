import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { Notificacao } from '../models/notificacao.model';
import { PagedResponse } from './categoria.service';

// Notificacoes do usuario logado (geradas pelo back a partir dos eventos da fila).
// Guarda o total de nao lidas num signal: o sino e a tela de notificacoes leem o mesmo numero.
@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private readonly apiUrl = 'http://localhost:8080/notificacoes';
  private readonly http = inject(HttpClient);

  readonly naoLidas = signal(0);

  findAll(page = 0, pageSize = 10, somenteNaoLidas = false): Observable<PagedResponse<Notificacao>> {
    const params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize)
      .set('somenteNaoLidas', somenteNaoLidas);
    return this.http.get<PagedResponse<Notificacao>>(this.apiUrl, { params });
  }

  contarNaoLidas(): Observable<number> {
    return this.http.get<{ total: number }>(`${this.apiUrl}/nao-lidas`).pipe(
      map((resposta) => resposta.total),
      tap((total) => this.naoLidas.set(total)),
    );
  }

  marcarComoLida(id: number): Observable<void> {
    return this.http
      .patch<void>(`${this.apiUrl}/${id}/leitura`, null)
      .pipe(tap(() => this.naoLidas.update((total) => Math.max(0, total - 1))));
  }

  marcarTodasComoLidas(): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/leitura`, null).pipe(tap(() => this.naoLidas.set(0)));
  }
}
