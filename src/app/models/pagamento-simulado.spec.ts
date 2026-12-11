import { codigoPixSimulado, hashTexto, linhaDigitavelSimulada, modulosQrIlustrativo } from './pagamento-simulado';

describe('pagamento-simulado', () => {
  it('gera sempre o mesmo hash para o mesmo texto', () => {
    expect(hashTexto('3-2-')).toBe(hashTexto('3-2-'));
    expect(hashTexto('3-2-')).not.toBe(hashTexto('3-1-'));
  });

  it('marca o codigo Pix como simulado e leva o valor em centavos', () => {
    const codigo = codigoPixSimulado('2-2-', 199);
    expect(codigo).toContain('FINCONTROLSIMUL');
    expect(codigo).toContain('19900');
    expect(codigoPixSimulado('2-2-', 199)).toBe(codigo);
  });

  it('formata a linha digitavel com 47 digitos', () => {
    const linha = linhaDigitavelSimulada('2-2-', 199);
    expect(linha.replace(/\D/g, '')).toHaveLength(47);
    expect(linha).toMatch(/^\d{5}\.\d{5} \d{5}\.\d{6} \d{5}\.\d{6} \d \d{14}$/);
  });

  it('desenha o QR com os tres quadrados de canto', () => {
    const caminho = modulosQrIlustrativo('qualquer');
    // canto superior esquerdo, superior direito e inferior esquerdo
    expect(caminho).toContain('M0 0h1v1h-1z');
    expect(caminho).toContain('M24 0h1v1h-1z');
    expect(caminho).toContain('M0 24h1v1h-1z');
    expect(modulosQrIlustrativo('qualquer')).toBe(caminho);
  });
});
