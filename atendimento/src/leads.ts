// Estado de cada conversa, guardado num JSON em PASTA_DADOS/leads.json.
// A memória da conversa em si fica na sessão do Agent SDK (sessionId);
// aqui fica só o que o serviço precisa para decidir quem responde.

import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

export type Status = 'bot' | 'humano';

export interface Lead {
  telefone: string;
  nome?: string;
  origem?: string; // curitiba, canoinhas, anuncio, direto
  sessionId?: string;
  status: Status;
  /** Até quando o bot fica calado (ISO). Só vale com status "humano". */
  pausadoAte?: string;
  motivoEncaminhamento?: string;
  /** Últimas respostas do bot, para reconhecer o eco delas no webhook */
  ultimasRespostas: string[];
  criadoEm: string;
  atualizadoEm: string;
}

const arquivo = () => path.join(config.pastaDados, 'leads.json');
let leads: Record<string, Lead> | null = null;

function carregar(): Record<string, Lead> {
  if (leads) return leads;
  try {
    leads = JSON.parse(fs.readFileSync(arquivo(), 'utf8'));
  } catch {
    leads = {};
  }
  return leads!;
}

function salvar() {
  fs.mkdirSync(config.pastaDados, { recursive: true });
  const tmp = arquivo() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(leads, null, 2));
  fs.renameSync(tmp, arquivo());
}

export const normalizarTelefone = (t: string) => String(t).replace(/@.*$/, '').replace(/\D/g, '');

export function buscarLead(telefone: string): Lead | undefined {
  return carregar()[normalizarTelefone(telefone)];
}

export function todosLeads(): Lead[] {
  return Object.values(carregar());
}

export function salvarLead(dados: Partial<Lead> & { telefone: string }): Lead {
  const tel = normalizarTelefone(dados.telefone);
  const agora = new Date().toISOString();
  const atual = carregar()[tel];
  const padrao: Lead = { telefone: tel, status: 'bot', ultimasRespostas: [], criadoEm: agora, atualizadoEm: agora };
  const lead: Lead = {
    ...padrao,
    ...atual,
    ...dados,
    telefone: tel,
    atualizadoEm: agora,
  };
  carregar()[tel] = lead;
  salvar();
  return lead;
}

/** O bot pode responder agora? (pausa da Susana já venceu?) */
export function botAtivo(lead: Lead, agora = new Date()): boolean {
  if (lead.status === 'bot') return true;
  return !!lead.pausadoAte && new Date(lead.pausadoAte) <= agora;
}

const limpar = (t: string) => t.replace(/\s+/g, ' ').trim();

export function registrarResposta(telefone: string, texto: string) {
  const lead = buscarLead(telefone);
  if (!lead) return;
  salvarLead({ telefone, ultimasRespostas: [...lead.ultimasRespostas, limpar(texto)].slice(-10) });
}

/** A mensagem "fromMe" foi o próprio bot (eco do envio pela Evolution)? */
export function ehEcoDoBot(lead: Lead, texto: string): boolean {
  const t = limpar(texto);
  return lead.ultimasRespostas.some((r) => r === t);
}
