// Tipo da notificacao (enum TipoNotificacao do back, ids estaveis)
export class TipoNotificacao {
  id!: number;
  nome!: string;
}

export const NOTIFICACAO_BOAS_VINDAS = 1;
export const NOTIFICACAO_TRANSACAO_CRIADA = 2;
export const NOTIFICACAO_META_ALERTA = 3;
export const NOTIFICACAO_META_ESTOURADA = 4;
export const NOTIFICACAO_PAGAMENTO_APROVADO = 5;
export const NOTIFICACAO_PAGAMENTO_RECUSADO = 6;
export const NOTIFICACAO_PAGAMENTO_ESTORNADO = 7;
export const NOTIFICACAO_ASSINATURA_ALTERADA = 8;
export const NOTIFICACAO_RECORRENCIA_GERADA = 9;

// NotificacaoResponseDTO do back
export interface Notificacao {
  id: number;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  // rota do front (ex.: "/metas"); pode vir nula
  link: string | null;
  lida: boolean;
  // "yyyy-MM-ddTHH:mm:ss"
  dataCadastro: string;
}

export interface VisualNotificacao {
  icone: string;
  tom: 'ok' | 'alerta' | 'erro' | 'info' | 'neutro';
}

// icone e cor de cada tipo (lista do sino e tela de notificacoes)
export function visualDaNotificacao(idTipo: number | null | undefined): VisualNotificacao {
  switch (idTipo) {
    case NOTIFICACAO_BOAS_VINDAS: return { icone: 'waving_hand', tom: 'info' };
    case NOTIFICACAO_TRANSACAO_CRIADA: return { icone: 'receipt_long', tom: 'neutro' };
    case NOTIFICACAO_META_ALERTA: return { icone: 'warning', tom: 'alerta' };
    case NOTIFICACAO_META_ESTOURADA: return { icone: 'error', tom: 'erro' };
    case NOTIFICACAO_PAGAMENTO_APROVADO: return { icone: 'check_circle', tom: 'ok' };
    case NOTIFICACAO_PAGAMENTO_RECUSADO: return { icone: 'credit_card_off', tom: 'erro' };
    case NOTIFICACAO_PAGAMENTO_ESTORNADO: return { icone: 'undo', tom: 'info' };
    case NOTIFICACAO_ASSINATURA_ALTERADA: return { icone: 'workspace_premium', tom: 'info' };
    case NOTIFICACAO_RECORRENCIA_GERADA: return { icone: 'event_repeat', tom: 'ok' };
    default: return { icone: 'notifications', tom: 'neutro' };
  }
}

// "agora", "há 5 min", "há 3 h", "ontem", "há 4 dias" ou a data (dd/MM/yyyy)
export function tempoDesde(dataIso: string, agora: Date = new Date()): string {
  const data = new Date(dataIso);
  const segundos = Math.max(0, Math.floor((agora.getTime() - data.getTime()) / 1000));
  if (segundos < 60) return 'agora';
  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  if (dias === 1) return 'ontem';
  if (dias < 7) return `há ${dias} dias`;
  const dd = String(data.getDate()).padStart(2, '0');
  const mm = String(data.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${data.getFullYear()}`;
}
