import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CupomValidado,
  MinhaAssinatura,
  MinhaTrocaResultado,
  TrocaPlanoRequest,
} from '../models/assinatura.model';
import { Pagamento } from '../models/pagamento.model';
import { PagedResponse } from './categoria.service';

// A assinatura do proprio usuario (checkout): mesmas regras da troca feita pelo admin (RN16).
// O pagamento e simulado (RN15): so o idFormaPagamento vai para o back.
@Injectable({ providedIn: 'root' })
export class MinhaAssinaturaService {
  private readonly apiUrl = 'http://localhost:8080/minha-assinatura';
  private readonly http = inject(HttpClient);

  buscar(): Observable<MinhaAssinatura> {
    return this.http.get<MinhaAssinatura>(this.apiUrl);
  }

  // 400 no campo "codigoCupom" quando o cupom nao vale (inexistente, expirado, esgotado ou de outro plano)
  validarCupom(codigo: string, idPlano: number): Observable<CupomValidado> {
    const params = new HttpParams().set('idPlano', idPlano);
    return this.http.get<CupomValidado>(`${this.apiUrl}/cupons/${encodeURIComponent(codigo.trim())}`, { params });
  }

  // previa (vale agora ou fica agendada, credito, valor cobrado) sem alterar nada
  simularTroca(troca: TrocaPlanoRequest): Observable<MinhaTrocaResultado> {
    return this.http.post<MinhaTrocaResultado>(`${this.apiUrl}/troca/simulacao`, troca);
  }

  trocarPlano(troca: TrocaPlanoRequest): Observable<MinhaTrocaResultado> {
    return this.http.post<MinhaTrocaResultado>(`${this.apiUrl}/troca`, troca);
  }

  desfazerTroca(): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/troca`);
  }

  // volta ao Gratuito na proxima cobranca
  cancelar(): Observable<MinhaTrocaResultado> {
    return this.http.post<MinhaTrocaResultado>(`${this.apiUrl}/cancelamento`, null);
  }

  pagamentos(page = 0, pageSize = 5): Observable<PagedResponse<Pagamento>> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<PagedResponse<Pagamento>>(`${this.apiUrl}/pagamentos`, { params });
  }
}
