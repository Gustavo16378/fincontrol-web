import { mesDe, mesesEntre, nomeDoMes, rotuloCurtoDoMes, somarMeses } from './mes';

describe('utils/mes', () => {
  it('formata o mes local da data', () => {
    expect(mesDe(new Date(2026, 11, 31))).toBe('2026-12');
    expect(mesDe(new Date(2027, 0, 1))).toBe('2027-01');
  });

  it('soma e subtrai meses atravessando o ano', () => {
    expect(somarMeses('2026-12', 1)).toBe('2027-01');
    expect(somarMeses('2026-01', -1)).toBe('2025-12');
    expect(somarMeses('2026-07', -6)).toBe('2026-01');
  });

  it('escreve o nome do mes por extenso em portugues', () => {
    expect(nomeDoMes('2026-03')).toBe('março de 2026');
    expect(nomeDoMes('2026-12')).toBe('dezembro de 2026');
  });

  it('gera o rotulo curto do eixo', () => {
    expect(rotuloCurtoDoMes('2026-07')).toEqual({ rotulo: 'jul', sufixo: '26' });
  });

  it('lista os meses de um intervalo', () => {
    expect(mesesEntre('2026-11', '2027-02')).toEqual(['2026-11', '2026-12', '2027-01', '2027-02']);
    expect(mesesEntre('2026-12', '2026-11')).toEqual([]);
  });
});
