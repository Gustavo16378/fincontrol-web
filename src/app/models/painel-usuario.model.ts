import { SituacaoMeta } from './meta.model';
import { Transacao } from './transacao.model';

// Gasto de uma categoria de despesa no mes, comparado ao mes anterior (RN04)
export interface GastoCategoria {
  idCategoria: number;
  nome: string;
  cor: string | null;
  total: number;
  percentual: number;
  totalMesAnterior: number;
  // null quando o mes anterior nao teve gasto
  variacaoPercentual: number | null;
}

export interface EvolucaoMes {
  // "yyyy-MM"
  mes: string;
  receitas: number;
  despesas: number;
  saldo: number;
}

export interface MetaDoPainel {
  id: number;
  categoria: string;
  cor: string | null;
  valorLimite: number;
  gasto: number;
  percentual: number;
  situacao: SituacaoMeta;
}

// GET /meu-painel?mes=yyyy-MM. Saldo (RN01) e projecao (RN03) calculados no back.
export interface PainelUsuario {
  mes: string;
  receitas: number;
  despesas: number;
  saldo: number;
  receitasMesAnterior: number;
  despesasMesAnterior: number;
  variacaoDespesasPercentual: number | null;
  projecaoDespesasFimMes: number;
  diasRestantes: number;
  gastosPorCategoria: GastoCategoria[];
  // 6 meses terminando no mes pedido
  evolucao: EvolucaoMes[];
  metas: MetaDoPainel[];
  ultimasTransacoes: Transacao[];
}

// tom da variacao de uma DESPESA: gastar mais e ruim (vermelho), gastar menos e bom (verde)
export function tomDaVariacaoDespesa(variacao: number | null | undefined): 'alta' | 'queda' | 'neutra' {
  if (variacao == null || Math.abs(variacao) < 0.05) return 'neutra';
  return variacao > 0 ? 'alta' : 'queda';
}
