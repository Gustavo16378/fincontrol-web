import { HttpErrorResponse } from '@angular/common/http';
import { ehBloqueioDoPlano, mensagemDeLimiteDoPlano } from './plano-bloqueio';

describe('utils/plano-bloqueio', () => {
  const limite = new HttpErrorResponse({
    status: 400,
    error: { errors: [{ field: 'plano', message: 'Seu plano permite até 50 transações por mês.' }] },
  });

  it('le a mensagem do 400 no campo plano', () => {
    expect(mensagemDeLimiteDoPlano(limite)).toBe('Seu plano permite até 50 transações por mês.');
  });

  it('ignora outros erros de validacao', () => {
    const outro = new HttpErrorResponse({ status: 400, error: { errors: [{ field: 'valor', message: 'x' }] } });
    expect(mensagemDeLimiteDoPlano(outro)).toBeNull();
    expect(mensagemDeLimiteDoPlano(new Error('x'))).toBeNull();
  });

  it('separa o 403 do plano do 403 de papel', () => {
    const plano = new HttpErrorResponse({
      status: 403,
      error: { detail: 'Recorrências não estão incluídas no seu plano.' },
    });
    const papel = new HttpErrorResponse({
      status: 403,
      error: { detail: 'Você não tem permissão para acessar este recurso.' },
    });
    expect(ehBloqueioDoPlano(plano)).toBe(true);
    expect(ehBloqueioDoPlano(papel)).toBe(false);
  });
});
