// Meses no formato da API ("yyyy-MM"), usados no painel do usuario e nas metas.

const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_COMPLETOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto',
  'setembro', 'outubro', 'novembro', 'dezembro'];

// mes (local) da data: "2026-12"
export function mesDe(data: Date): string {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
}

export function mesAtual(): string {
  return mesDe(new Date());
}

// "2026-12" + 1 = "2027-01"; aceita negativos
export function somarMeses(mes: string, quantidade: number): string {
  const [ano, numero] = mes.split('-').map(Number);
  return mesDe(new Date(ano, numero - 1 + quantidade, 1));
}

// "2026-12" -> "dezembro de 2026"
export function nomeDoMes(mes: string): string {
  const [ano, numero] = mes.split('-').map(Number);
  return `${MESES_COMPLETOS[numero - 1]} de ${ano}`;
}

// "2026-12" -> { rotulo: "dez", sufixo: "26" } (eixo dos graficos)
export function rotuloCurtoDoMes(mes: string): { rotulo: string; sufixo: string } {
  const [ano, numero] = mes.split('-').map(Number);
  return { rotulo: MESES_CURTOS[numero - 1], sufixo: String(ano).slice(2) };
}

// lista de meses de "inicio" ate "fim" (inclusive), em ordem
export function mesesEntre(inicio: string, fim: string): string[] {
  const meses: string[] = [];
  for (let mes = inicio; mes <= fim; mes = somarMeses(mes, 1)) meses.push(mes);
  return meses;
}
