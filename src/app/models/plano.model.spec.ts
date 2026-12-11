import { criarPlano } from '../testing/planos-falsos';
import { economiaAnual, modulosDoPlano, precoComDesconto } from './plano.model';

describe('modulosDoPlano', () => {
  it('lista os modulos liberados na ordem da tabela', () => {
    const plano = criarPlano({ liberaRecorrencias: true, liberaFiscal: true, liberaExportacao: true });

    expect(modulosDoPlano(plano)).toEqual(['Recorrências', 'Fiscal', 'Exportação']);
  });

  it('lista so os liberados', () => {
    expect(modulosDoPlano(criarPlano({ liberaFiscal: true }))).toEqual(['Fiscal']);
  });

  it('devolve lista vazia quando o plano nao libera nenhum modulo', () => {
    expect(modulosDoPlano(criarPlano())).toEqual([]);
  });
});

describe('economiaAnual', () => {
  it('compara o anual com 12 mensalidades', () => {
    expect(economiaAnual({ precoMensal: 19.9, precoAnual: 199 })).toBe(16.7);
  });

  it('e zero no gratuito ou quando o anual nao e mais barato', () => {
    expect(economiaAnual({ precoMensal: 0, precoAnual: 0 })).toBe(0);
    expect(economiaAnual({ precoMensal: 10, precoAnual: 130 })).toBe(0);
  });
});

describe('precoComDesconto', () => {
  it('aplica o percentual do cupom com centavos', () => {
    expect(precoComDesconto(199, 10)).toBe(179.1);
    expect(precoComDesconto(49.9, 100)).toBe(0);
    expect(precoComDesconto(49.9, null)).toBe(49.9);
  });
});
