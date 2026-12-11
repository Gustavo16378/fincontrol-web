import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Meta, MetaRequest } from '../models/meta.model';

// Metas de gasto por categoria e mes (RN02). A lista e do mes, sem paginacao.
@Injectable({ providedIn: 'root' })
export class MetaService {
  private readonly apiUrl = 'http://localhost:8080/metas';
  private readonly http = inject(HttpClient);

  listar(mes: string): Observable<Meta[]> {
    return this.http.get<Meta[]>(this.apiUrl, { params: new HttpParams().set('mes', mes) });
  }

  findById(id: number | string): Observable<Meta> {
    return this.http.get<Meta>(`${this.apiUrl}/${id}`);
  }

  create(meta: MetaRequest): Observable<Meta> {
    return this.http.post<Meta>(this.apiUrl, meta);
  }

  update(id: number, meta: MetaRequest): Observable<Meta> {
    return this.http.put<Meta>(`${this.apiUrl}/${id}`, meta);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // copia para "para" as metas de "de" que ainda nao existem la; devolve as metas do destino
  copiar(de: string, para: string): Observable<Meta[]> {
    const params = new HttpParams().set('de', de).set('para', para);
    return this.http.post<Meta[]>(`${this.apiUrl}/copia`, null, { params });
  }
}
