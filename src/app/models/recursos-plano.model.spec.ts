import { percentualDeUso } from './recursos-plano.model';

describe('percentualDeUso', () => {
  it('calcula o uso do limite com uma casa e no maximo 100', () => {
    expect(percentualDeUso(12, 50)).toBe(24);
    expect(percentualDeUso(1, 3)).toBe(33.3);
    expect(percentualDeUso(80, 50)).toBe(100);
  });

  it('e zero sem limite', () => {
    expect(percentualDeUso(5, 0)).toBe(0);
  });
});
