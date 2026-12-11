import {
  META_ALERTA,
  META_DENTRO,
  META_ESTOURADA,
  larguraDaBarra,
  restanteDaMeta,
  situacaoPorPercentual,
  tomDaMeta,
} from './meta.model';

describe('meta.model', () => {
  it('pinta a barra pela situacao (semaforo)', () => {
    expect(tomDaMeta(META_DENTRO)).toBe('ok');
    expect(tomDaMeta(META_ALERTA)).toBe('alerta');
    expect(tomDaMeta(META_ESTOURADA)).toBe('erro');
    expect(tomDaMeta(null)).toBe('ok');
  });

  it('classifica pelo percentual com os limites de 80% e 100%', () => {
    expect(situacaoPorPercentual(0)).toBe(META_DENTRO);
    expect(situacaoPorPercentual(79.99)).toBe(META_DENTRO);
    expect(situacaoPorPercentual(80)).toBe(META_ALERTA);
    expect(situacaoPorPercentual(99.9)).toBe(META_ALERTA);
    expect(situacaoPorPercentual(100)).toBe(META_ESTOURADA);
    expect(situacaoPorPercentual(135)).toBe(META_ESTOURADA);
  });

  it('limita a largura da barra entre 0 e 100', () => {
    expect(larguraDaBarra(42.5)).toBe(42.5);
    expect(larguraDaBarra(150)).toBe(100);
    expect(larguraDaBarra(-3)).toBe(0);
    expect(larguraDaBarra(null)).toBe(0);
  });

  it('calcula o restante com centavos e fica negativo quando estoura', () => {
    expect(restanteDaMeta({ valorLimite: 1000, gasto: 820.5 })).toBe(179.5);
    expect(restanteDaMeta({ valorLimite: 300, gasto: 312.4 })).toBe(-12.4);
  });
});
