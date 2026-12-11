// POST /irpf/simulacao (RN10)
export interface SimulacaoIrpfRequest {
  rendaMensal: number | null;
  dependentes: number;
  outrasDeducoes: number;
  // true = usa a soma das receitas do mes como renda
  usarReceitasDoMes: boolean;
  // "yyyy-MM"
  mes: string;
}

export interface FaixaSimulada {
  limiteInferior: number;
  // null na ultima faixa (sem teto)
  limiteSuperior: number | null;
  aliquota: number;
  parcelaDeduzir: number;
  aplicada: boolean;
}

export interface SimulacaoIrpf {
  rendaMensal: number;
  deducaoDependentes: number;
  outrasDeducoes: number;
  baseCalculo: number;
  aliquota: number;
  parcelaDeduzir: number;
  impostoMensal: number;
  aliquotaEfetiva: number;
  impostoAnualEstimado: number;
  // "yyyy-MM-dd": inicio da vigencia da tabela usada
  vigenciaTabela: string;
  faixas: FaixaSimulada[];
}
