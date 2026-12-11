import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PainelUsuario } from '../models/painel-usuario.model';

// Tela Inicio do usuario: totais do mes, projecao, evolucao, gastos por categoria e metas
@Injectable({ providedIn: 'root' })
export class PainelUsuarioService {
  private readonly apiUrl = 'http://localhost:8080/meu-painel';
  private readonly http = inject(HttpClient);

  // mes "yyyy-MM"; sem mes, o back usa o mes atual
  buscar(mes?: string): Observable<PainelUsuario> {
    const params = mes ? new HttpParams().set('mes', mes) : undefined;
    return this.http.get<PainelUsuario>(this.apiUrl, { params });
  }
}
