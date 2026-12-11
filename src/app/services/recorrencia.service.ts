import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Recorrencia, RecorrenciaRequest, ResultadoGeracao } from '../models/recorrencia.model';
import { PagedResponse } from './categoria.service';

// Lancamentos que se repetem todo mes. Depende do plano (liberaRecorrencias): sem ele, o back responde 403.
@Injectable({ providedIn: 'root' })
export class RecorrenciaService {
  private readonly apiUrl = 'http://localhost:8080/recorrencias';
  private readonly http = inject(HttpClient);

  findAll(page = 0, pageSize = 10): Observable<PagedResponse<Recorrencia>> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<PagedResponse<Recorrencia>>(this.apiUrl, { params });
  }

  findById(id: number | string): Observable<Recorrencia> {
    return this.http.get<Recorrencia>(`${this.apiUrl}/${id}`);
  }

  create(recorrencia: RecorrenciaRequest): Observable<Recorrencia> {
    return this.http.post<Recorrencia>(this.apiUrl, recorrencia);
  }

  update(id: number, recorrencia: RecorrenciaRequest): Observable<Recorrencia> {
    return this.http.put<Recorrencia>(`${this.apiUrl}/${id}`, recorrencia);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // gera agora os lancamentos que ja venceram (o scheduler do back faz o mesmo toda madrugada)
  gerarPendentes(): Observable<ResultadoGeracao> {
    return this.http.post<ResultadoGeracao>(`${this.apiUrl}/geracao`, null);
  }
}
