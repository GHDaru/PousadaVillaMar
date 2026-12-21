// Regras de quem o bot atende e quando ele fica calado.

import { config } from './config.js';
import { responder as responderPadrao, type Entrada, type RespostaAgente } from './agente.js';
import { botAtivo, buscarLead, ehEcoDoBot, normalizarTelefone, registrarResposta, salvarLead } from './leads.js';

export interface MensagemRecebida {
  telefone: string;
  texto: string;
  nome?: string;
  /** true quando o WhatsApp marca a conversa como vinda de anúncio (clique para WhatsApp) */
  anuncio?: boolean;
}

export type Resultado =
  | { responder: false; motivo: 'sem_texto' | 'fora_do_escopo' | 'com_atendente' | 'agrupada' }
  | {
      responder: true;
      telefone: string;
      texto: string;
      nome?: string;
      origem?: string;
      encaminhar: boolean;
      motivoEncaminhamento?: string;
      resumo?: string;
    };

type Responder = (e: Entrada) => Promise<RespostaAgente>;

const pendentes = new Map<string, { textos: string[]; seq: number }>();
const filas = new Map<string, Promise<unknown>>();
const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function detectarOrigem(texto: string): string | undefined {
  const t = texto.toLowerCase();
  if (t.includes('curitiba')) return 'curitiba';
  if (t.includes('canoinhas')) return 'canoinhas';
  return undefined;
}

function emFila<T>(tel: string, fn: () => Promise<T>): Promise<T> {
  const anterior = filas.get(tel) ?? Promise.resolve();
  const atual = anterior.catch(() => {}).then(fn);
  filas.set(tel, atual);
  atual.finally(() => {
    if (filas.get(tel) === atual) filas.delete(tel);
  });
  return atual;
}

export async function processarMensagem(m: MensagemRecebida, responder: Responder = responderPadrao): Promise<Resultado> {
  const tel = normalizarTelefone(m.telefone);
  const texto = (m.texto ?? '').trim();
  if (!tel || !texto) return { responder: false, motivo: 'sem_texto' };

  let lead = buscarLead(tel);
  if (!lead) {
    const veioDeAnuncio = config.modo === 'todos' || m.anuncio || config.gatilho.test(texto);
    if (!veioDeAnuncio) return { responder: false, motivo: 'fora_do_escopo' };
    lead = salvarLead({ telefone: tel, nome: m.nome, origem: detectarOrigem(texto) ?? (m.anuncio ? 'anuncio' : 'direto') });
  } else if (!botAtivo(lead)) {
    return { responder: false, motivo: 'com_atendente' };
  } else if (lead.status === 'humano') {
    // a pausa venceu: o bot volta a responder
    lead = salvarLead({ telefone: tel, status: 'bot', pausadoAte: undefined });
  }

  // Junta mensagens seguidas ("oi" + "queria ver o natal" + ...) numa resposta só
  const p = pendentes.get(tel) ?? { textos: [], seq: 0 };
  p.textos.push(texto);
  const meu = ++p.seq;
  pendentes.set(tel, p);
  await dormir(config.esperaMs);
  if (pendentes.get(tel)?.seq !== meu) return { responder: false, motivo: 'agrupada' };

  return emFila(tel, async () => {
    const fila = pendentes.get(tel);
    const mensagens = fila?.textos.splice(0) ?? [texto];
    if (!mensagens.length) return { responder: false, motivo: 'agrupada' } as const;
    const atual = buscarLead(tel)!;
    if (!botAtivo(atual)) return { responder: false, motivo: 'com_atendente' } as const;

    const r = await responder({ mensagens, nome: m.nome ?? atual.nome, origem: atual.origem, sessionId: atual.sessionId });

    salvarLead({ telefone: tel, sessionId: r.sessionId ?? atual.sessionId, nome: m.nome ?? atual.nome });
    registrarResposta(tel, r.texto);
    if (r.encaminhamento) {
      salvarLead({
        telefone: tel,
        status: 'humano',
        pausadoAte: new Date(Date.now() + config.pausaHumanoHoras * 3_600_000).toISOString(),
        motivoEncaminhamento: r.encaminhamento.motivo,
      });
    }
    return {
      responder: true,
      telefone: tel,
      texto: r.texto,
      nome: m.nome ?? atual.nome,
      origem: atual.origem,
      encaminhar: !!r.encaminhamento,
      motivoEncaminhamento: r.encaminhamento?.motivo,
      resumo: r.encaminhamento?.resumo,
    } as const;
  });
}

/**
 * Mensagem que saiu do número da pousada (fromMe). Se não for o eco de uma
 * resposta do bot, foi a Susana escrevendo: o bot fica calado nessa conversa.
 */
export function registrarMensagemDaAtendente(telefone: string, texto: string) {
  const lead = buscarLead(telefone);
  if (!lead) return { pausado: false, motivo: 'contato_nao_e_lead' };
  if (ehEcoDoBot(lead, texto ?? '')) return { pausado: false, motivo: 'eco_do_bot' };
  const pausadoAte = new Date(Date.now() + config.pausaHumanoHoras * 3_600_000).toISOString();
  salvarLead({ telefone, status: 'humano', pausadoAte, motivoEncaminhamento: lead.motivoEncaminhamento ?? 'atendente_assumiu' });
  return { pausado: true, pausadoAte };
}
