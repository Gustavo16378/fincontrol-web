import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { SimulacaoIrpf, SimulacaoIrpfRequest } from '../models/irpf.model';

// Simulador de IRPF mensal (RN10) com a tabela vigente cadastrada pelo admin. Depende do plano (liberaFiscal).
@Injectable({ providedIn: 'root' })
export class IrpfService {
  private readonly apiUrl = 'http://localhost:8080/irpf';
  private readonly http = inject(HttpClient);

  simular(dados: SimulacaoIrpfRequest): Observable<SimulacaoIrpf> {
    return this.http.post<SimulacaoIrpf>(`${this.apiUrl}/simulacao`, dados);
  }
}
