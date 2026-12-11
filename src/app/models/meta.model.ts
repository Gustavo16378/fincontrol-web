import { Categoria } from './categoria.model';

// Situacao da meta no mes (enum SituacaoMeta do back): >= 80% alerta, >= 100% estourada
export class SituacaoMeta {
  id!: number;
  nome!: string;
}

export const META_DENTRO = 1;
export const META_ALERTA = 2;
export const META_ESTOURADA = 3;

export const SITUACOES_META: SituacaoMeta[] = [
  { id: META_DENTRO, nome: 'Dentro do limite' },
  { id: META_ALERTA, nome: 'Alerta' },
  { id: META_ESTOURADA, nome: 'Estourada' },
];

// Limite de gasto de uma categoria de despesa num mes (RN02)
export interface Meta {
  id: number;
  // "yyyy-MM"
  mes: string;
  valorLimite: number;
  gasto: number;
  percentual: number;
  situacao: SituacaoMeta;
  categoria: Categoria;
}

// Corpo do POST/PUT (MetaRequestDTO do back)
export interface MetaRequest {
  idCategoria: number;
  mes: string;
  valorLimite: number;
}

export type TomMeta = 'ok' | 'alerta' | 'erro';

// cor da barra (semaforo) pela situacao calculada no back
export function tomDaMeta(idSituacao: number | null | undefined): TomMeta {
  switch (idSituacao) {
    case META_ESTOURADA: return 'erro';
    case META_ALERTA: return 'alerta';
    default: return 'ok';
  }
}

// mesma regra do back, para quando so ha o percentual
export function situacaoPorPercentual(percentual: number): number {
  if (percentual >= 100) return META_ESTOURADA;
  if (percentual >= 80) return META_ALERTA;
  return META_DENTRO;
}

// largura da barra: nunca passa de 100% (o texto mostra o percentual real)
export function larguraDaBarra(percentual: number | null | undefined): number {
  if (!percentual || percentual < 0) return 0;
  return Math.min(100, percentual);
}

// quanto ainda pode gastar (negativo = passou do limite)
export function restanteDaMeta(meta: Pick<Meta, 'valorLimite' | 'gasto'>): number {
  return Math.round((meta.valorLimite - meta.gasto) * 100) / 100;
}
