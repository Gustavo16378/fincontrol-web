// Interface do pagamento SIMULADO do checkout (ambiente academico). Nada daqui e um meio de pagamento
// real: o codigo Pix e a linha do boleto sao textos ilustrativos e o QR nao e lido por nenhum banco.

// hash simples e deterministico (FNV-1a de 32 bits), para os desenhos nao mudarem a cada render
export function hashTexto(texto: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

function centavos(valor: number): string {
  return String(Math.round(valor * 100));
}

// texto no estilo "copia e cola", marcado como simulado
export function codigoPixSimulado(referencia: string, valor: number): string {
  const id = hashTexto(`${referencia}:${valor}`).toString(16).toUpperCase().padStart(8, '0');
  return `00020126360014BR.GOV.BCB.PIX0114FINCONTROLSIMUL520400005303986540${centavos(valor)}5802BR5915FINCONTROL DEMO6006PALMAS62120508${id}6304SIMU`;
}

// linha digitavel ilustrativa (47 digitos agrupados como a de um boleto)
export function linhaDigitavelSimulada(referencia: string, valor: number): string {
  const base = String(hashTexto(referencia)).padStart(10, '0');
  const valorCampo = centavos(valor).padStart(10, '0');
  const digitos = `00190000090${base}0000000000${base.slice(0, 5)}1${'9999'}${valorCampo}`.slice(0, 47).padEnd(47, '0');
  return `${digitos.slice(0, 5)}.${digitos.slice(5, 10)} ${digitos.slice(10, 15)}.${digitos.slice(15, 21)} ${digitos.slice(21, 26)}.${digitos.slice(26, 32)} ${digitos.slice(32, 33)} ${digitos.slice(33)}`;
}

export const TAMANHO_QR = 25;

// caminho SVG de um "QR" ilustrativo 25x25: os tres quadrados de canto e modulos pseudoaleatorios
export function modulosQrIlustrativo(texto: string): string {
  let semente = hashTexto(texto) || 1;
  const aleatorio = () => {
    // xorshift32
    semente ^= semente << 13;
    semente ^= semente >>> 17;
    semente ^= semente << 5;
    return (semente >>> 0) / 0xffffffff;
  };
  const n = TAMANHO_QR;
  const emCanto = (x: number, y: number) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  const canto = (x: number, y: number) => {
    const cx = x < 8 ? x : x - (n - 7);
    const cy = y < 8 ? y : y - (n - 7);
    if (cx < 0 || cy < 0 || cx > 6 || cy > 6) return false;
    return cx === 0 || cx === 6 || cy === 0 || cy === 6 || (cx >= 2 && cx <= 4 && cy >= 2 && cy <= 4);
  };
  let caminho = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const preenchido = emCanto(x, y) ? canto(x, y) : aleatorio() > 0.52;
      if (preenchido) caminho += `M${x} ${y}h1v1h-1z`;
    }
  }
  return caminho;
}
