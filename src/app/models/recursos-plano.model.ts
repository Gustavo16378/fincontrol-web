// GET /meu-plano/recursos: limites do plano vigente e o uso no mes corrente (RN17)
export interface RecursosPlano {
  plano: string;
  limiteTransacoes: number;
  transacoesNoMes: number;
  limiteMetas: number;
  metasNoMes: number;
  liberaRecorrencias: boolean;
  liberaFiscal: boolean;
  liberaExportacao: boolean;
}

// modulo que depende do plano (bloqueio com o estado "Recurso do plano ...")
export type ModuloPlano = 'recorrencias' | 'fiscal' | 'exportacao';

// percentual usado de um limite (0 a 100), para a barra de uso
export function percentualDeUso(usado: number, limite: number): number {
  if (!limite || limite <= 0) return 0;
  return Math.min(100, Math.round((usado / limite) * 1000) / 10);
}
