import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ApiProblem } from '../models/api-problem.model';

// Limites do plano (RN17). Passar do limite do mes (transacoes, metas) e um 400 com o campo "plano";
// modulo que o plano nao libera (recorrencias, IRPF) e um 403 cujo detail fala do plano.

export const ROTA_CATALOGO = '/planos/catalogo';

// mensagem do 400 de limite do plano, ou null se o erro for outro
export function mensagemDeLimiteDoPlano(erro: unknown): string | null {
  if (!(erro instanceof HttpErrorResponse) || erro.status !== 400) return null;
  const problem = erro.error as ApiProblem | null;
  return problem?.errors?.find((e) => e.field === 'plano')?.message ?? null;
}

// 403 de modulo fora do plano (diferente do 403 de papel, que fala de permissao)
export function ehBloqueioDoPlano(erro: unknown): boolean {
  if (!(erro instanceof HttpErrorResponse) || erro.status !== 403) return false;
  const detail = (erro.error as ApiProblem | null)?.detail ?? '';
  return /plano/i.test(detail);
}

// snack com a mensagem do back e a acao "Ver planos"
export function avisarLimiteDoPlano(snack: MatSnackBar, router: Router, mensagem: string): void {
  snack
    .open(mensagem, 'Ver planos', { duration: 8000, horizontalPosition: 'end', verticalPosition: 'top' })
    .onAction()
    .subscribe(() => router.navigateByUrl(ROTA_CATALOGO));
}
