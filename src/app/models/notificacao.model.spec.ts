import {
  NOTIFICACAO_META_ESTOURADA,
  NOTIFICACAO_RECORRENCIA_GERADA,
  tempoDesde,
  visualDaNotificacao,
} from './notificacao.model';

describe('notificacao.model', () => {
  const agora = new Date(2026, 11, 12, 10, 0, 0);

  it('escolhe icone e cor pelo tipo', () => {
    expect(visualDaNotificacao(NOTIFICACAO_META_ESTOURADA)).toEqual({ icone: 'error', tom: 'erro' });
    expect(visualDaNotificacao(NOTIFICACAO_RECORRENCIA_GERADA).icone).toBe('event_repeat');
    expect(visualDaNotificacao(999).icone).toBe('notifications');
  });

  it('descreve ha quanto tempo a notificacao chegou', () => {
    expect(tempoDesde('2026-12-12T09:59:40', agora)).toBe('agora');
    expect(tempoDesde('2026-12-12T09:45:00', agora)).toBe('há 15 min');
    expect(tempoDesde('2026-12-12T07:00:00', agora)).toBe('há 3 h');
    expect(tempoDesde('2026-12-11T08:00:00', agora)).toBe('ontem');
    expect(tempoDesde('2026-12-08T10:00:00', agora)).toBe('há 4 dias');
    expect(tempoDesde('2026-11-20T10:00:00', agora)).toBe('20/11/2026');
  });
});
