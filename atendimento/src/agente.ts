// O atendente: uma sessão do Claude Agent SDK por telefone. A sessão guarda a
// conversa inteira (memória), e cada mensagem nova retoma a mesma sessão com
// `resume`. O agente só tem as duas ferramentas da pousada: nenhuma
// ferramenta do Claude Code (arquivos, terminal, web) fica ligada.

import fs from 'node:fs';
import path from 'node:path';
import { createSdkMcpServer, query, tool } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';
import { config } from './config.js';
import { promptDeSistema } from './conhecimento.js';
import { lerDisponibilidade, situacao } from './disponibilidade.js';
import { cotar, noitesEntre, regrasDeEstadia } from './precos.js';
import { UNIDADES } from './unidades.js';

export interface Encaminhamento {
  motivo: string;
  resumo: string;
}

export interface RespostaAgente {
  texto: string;
  sessionId?: string;
  encaminhamento?: Encaminhamento;
  custoUsd?: number;
  erro?: string;
}

const dataISO = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use AAAA-MM-DD');

const texto = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });

/** Monta as opções para as datas e o grupo (usado pela ferramenta e nos testes) */
export async function montarOpcoes(chegada: string, saida: string, pessoas?: number) {
  const noites = noitesEntre(chegada, saida).length;
  if (!noites) return { erro: 'A data de saída precisa ser depois da chegada.' };
  const dados = await lerDisponibilidade();
  const opcoes = UNIDADES.filter((u) => !pessoas || u.capacidade >= pessoas || u.id === 'prainha_cama').map((u) => {
    const sit = situacao(dados, u.calendario, chegada, saida);
    const item: Record<string, unknown> = {
      id: u.id,
      nome: u.nome,
      capacidade: u.capacidade,
      situacao: sit,
    };
    // O site só diz se TODAS as camas estão ocupadas; o quarto inteiro precisa confirmar
    if (u.id === 'prainha' && sit === 'livre') item.situacao = 'confirmar_com_atendente';
    const regras = regrasDeEstadia(u.id, chegada, saida);
    if (regras.length) item.regras = regras;
    if (config.cotarPrecos && sit !== 'ocupado') {
      const c = cotar(u.id, chegada, saida);
      if (c.ok) {
        const ajuste = (v: number) => Math.round(v * config.fatorPreco);
        item.valor_total = ajuste(c.cotacao.total);
        item.valor_por_noite = [...new Set(c.cotacao.noites.map((n) => ajuste(n.valor)))];
        if (u.id === 'prainha_cama') item.obs_valor = 'valor por pessoa (por cama)';
      } else item.valor = c.motivo;
    }
    return item;
  });
  return {
    chegada,
    saida,
    noites,
    pessoas: pessoas ?? null,
    disponibilidade_atualizada_em: dados?.atualizadoEm ?? null,
    aviso: dados ? undefined : 'Não consegui ler o calendário agora: não afirme nada sobre disponibilidade, encaminhe para a atendente.',
    legenda: 'livre = sem reserva no Airbnb/Booking (ainda não é garantia); ocupado = já reservado; sem_informacao = fora dos próximos 45 dias ou calendário não lido, a atendente confirma.',
    opcoes,
  };
}

function servidorDaPousada(saida: { encaminhamento?: Encaminhamento }) {
  return createSdkMcpServer({
    name: 'pousada',
    version: '0.1.0',
    alwaysLoad: true,
    tools: [
      tool(
        'consultar_opcoes',
        'Consulta as acomodações para um período: quais estão livres no calendário do Airbnb/Booking, quantas pessoas cabem, regras de estadia mínima e (quando habilitado) o valor. Datas no formato AAAA-MM-DD; saída é o dia em que a pessoa vai embora.',
        {
          chegada: dataISO.describe('Dia de chegada, AAAA-MM-DD'),
          saida: dataISO.describe('Dia de saída, AAAA-MM-DD'),
          pessoas: z.number().int().min(1).max(30).optional().describe('Total de pessoas, se já souber'),
        },
        async ({ chegada, saida, pessoas }) => texto(JSON.stringify(await montarOpcoes(chegada, saida, pessoas))),
        { annotations: { readOnlyHint: true } },
      ),
      tool(
        'encaminhar_para_atendente',
        `Passa a conversa para a ${config.nomeAtendente} (pessoa da pousada), que fecha reserva, pagamento e casos especiais. Depois disso o assistente para de responder esse contato.`,
        {
          motivo: z.enum(['reserva', 'valores', 'grupo_ou_casa_inteira', 'reveillon', 'sem_disponibilidade_informada', 'reclamacao', 'pediu_pessoa', 'outro']),
          resumo: z.string().min(10).describe('Resumo para a atendente: nome, datas, pessoas, acomodação de interesse, pet, de onde vem, e o que falta resolver'),
        },
        async ({ motivo, resumo }) => {
          saida.encaminhamento = { motivo, resumo };
          return texto(`Encaminhado para a ${config.nomeAtendente}. Agora avise o hóspede numa frase curta que ela continua o atendimento por aqui em breve.`);
        },
      ),
    ],
  });
}

const agoraSP = () =>
  new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

export interface Entrada {
  mensagens: string[];
  nome?: string;
  origem?: string;
  sessionId?: string;
}

export async function responder(entrada: Entrada): Promise<RespostaAgente> {
  const saida: { encaminhamento?: Encaminhamento } = {};
  const pasta = path.join(config.pastaDados, 'sessoes');
  fs.mkdirSync(pasta, { recursive: true });

  const cabecalho = [
    `[WhatsApp, ${agoraSP()} (horário de Brasília)`,
    entrada.nome ? `nome no WhatsApp: ${entrada.nome}` : null,
    !entrada.sessionId && entrada.origem ? `veio do anúncio de ${entrada.origem}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const prompt = `${cabecalho}]\n${entrada.mensagens.join('\n')}`;

  let resultado: RespostaAgente = { texto: '' };
  try {
    for await (const msg of query({
      prompt,
      options: {
        model: config.modelo,
        effort: config.esforco,
        systemPrompt: promptDeSistema(),
        resume: entrada.sessionId,
        cwd: pasta,
        tools: [], // nenhuma ferramenta embutida do Claude Code
        mcpServers: { pousada: servidorDaPousada(saida) },
        allowedTools: ['mcp__pousada__consultar_opcoes', 'mcp__pousada__encaminhar_para_atendente'],
        permissionMode: 'dontAsk',
        settingSources: [],
        maxTurns: 8,
        persistSession: true,
        env: {
          ...process.env,
          CLAUDE_CONFIG_DIR: path.join(config.pastaDados, 'claude'),
          CLAUDE_AGENT_SDK_CLIENT_APP: 'villaemar-atendimento/0.1',
        },
      },
    })) {
      if (msg.type === 'result') {
        if (msg.subtype === 'success') {
          resultado = { texto: msg.result.trim(), sessionId: msg.session_id, custoUsd: msg.total_cost_usd };
        } else {
          resultado = { texto: '', sessionId: msg.session_id, erro: msg.subtype, custoUsd: msg.total_cost_usd };
        }
      }
    }
  } catch (err) {
    console.error('agente: erro ao responder:', err);
    resultado = { texto: '', erro: err instanceof Error ? err.message : String(err), sessionId: entrada.sessionId };
  }

  // Sem resposta do modelo: não deixa o hóspede no vácuo, passa para a atendente
  if (!resultado.texto) {
    saida.encaminhamento ??= { motivo: 'outro', resumo: `O assistente falhou (${resultado.erro ?? 'sem texto'}). Última mensagem: ${entrada.mensagens.join(' / ')}` };
    resultado.texto = `Obrigado pela mensagem! A ${config.nomeAtendente} já vai te responder por aqui.`;
  }
  return { ...resultado, encaminhamento: saida.encaminhamento };
}

