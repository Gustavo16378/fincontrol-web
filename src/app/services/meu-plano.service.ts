import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RecursosPlano } from '../models/recursos-plano.model';

// Limites e modulos do plano vigente do usuario logado, com o uso do mes (RN17)
@Injectable({ providedIn: 'root' })
export class MeuPlanoService {
  private readonly apiUrl = 'http://localhost:8080/meu-plano';
  private readonly http = inject(HttpClient);

  recursos(): Observable<RecursosPlano> {
    return this.http.get<RecursosPlano>(`${this.apiUrl}/recursos`);
  }
}
