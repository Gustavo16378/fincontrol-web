import { Categoria } from './categoria.model';
import { EscopoTransacao } from './escopo-transacao';
import { TipoTransacao } from './tipo-transacao';

// Lancamento que se repete todo mes no mesmo dia (salario, aluguel, internet)
export interface Recorrencia {
  id: number;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  escopo: EscopoTransacao;
  categoria: Categoria;
  // 1..31; em meses mais curtos vale o ultimo dia
  diaDoMes: number;
  // "yyyy-MM-dd"
  dataInicio: string;
  dataFim: string | null;
  ativa: boolean;
  ultimaGeracao: string | null;
  // proximo lancamento a ser gerado (null se encerrada ou inativa)
  proximaData: string | null;
}

// Corpo do POST/PUT (RecorrenciaRequestDTO do back)
export interface RecorrenciaRequest {
  descricao: string;
  valor: number;
  idTipo: number;
  idEscopo: number;
  idCategoria: number;
  diaDoMes: number;
  dataInicio: string;
  dataFim: string | null;
  ativa: boolean;
}

// POST /recorrencias/geracao
export interface ResultadoGeracao {
  geradas: number;
}
