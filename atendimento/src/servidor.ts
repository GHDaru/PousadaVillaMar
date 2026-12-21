// Servidor HTTP que o n8n chama.
//   POST /mensagem   {telefone, texto, nome?, anuncio?}  -> resposta do bot
//   POST /atendente  {telefone, texto}                   -> Susana escreveu: bot fica calado
//   POST /leads/:telefone/status {status: "bot"|"humano"} -> devolver/tirar a conversa do bot
//   GET  /leads                                           -> conversas e situação
//   GET  /saude
// Todas (menos /saude) exigem o cabeçalho X-Atendimento-Token.

import http from 'node:http';
import { config } from './config.js';
import { processarMensagem, registrarMensagemDaAtendente } from './atendimento.js';
import { buscarLead, salvarLead, todosLeads } from './leads.js';

function enviar(res: http.ServerResponse, status: number, corpo: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(corpo));
}

async function lerJson(req: http.IncomingMessage): Promise<any> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const c of req) {
    total += c.length;
    if (total > 256 * 1024) throw new Error('corpo grande demais');
    partes.push(c);
  }
  const texto = Buffer.concat(partes).toString('utf8');
  return texto ? JSON.parse(texto) : {};
}

const servidor = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://local');
    if (req.method === 'GET' && url.pathname === '/saude') return enviar(res, 200, { ok: true });

    if (!config.token || req.headers['x-atendimento-token'] !== config.token) return enviar(res, 401, { erro: 'token inválido' });

    if (req.method === 'POST' && url.pathname === '/mensagem') {
      const b = await lerJson(req);
      const r = await processarMensagem({ telefone: String(b.telefone ?? ''), texto: String(b.texto ?? ''), nome: b.nome || undefined, anuncio: !!b.anuncio });
      return enviar(res, 200, r);
    }

    if (req.method === 'POST' && url.pathname === '/atendente') {
      const b = await lerJson(req);
      return enviar(res, 200, registrarMensagemDaAtendente(String(b.telefone ?? ''), String(b.texto ?? '')));
    }

    const m = /^\/leads\/(\d+)\/status$/.exec(url.pathname);
    if (req.method === 'POST' && m) {
      const b = await lerJson(req);
      if (!buscarLead(m[1])) return enviar(res, 404, { erro: 'conversa não encontrada' });
      if (b.status !== 'bot' && b.status !== 'humano') return enviar(res, 400, { erro: 'status deve ser bot ou humano' });
      const lead = salvarLead({ telefone: m[1], status: b.status, pausadoAte: b.status === 'humano' ? '9999-12-31T00:00:00.000Z' : undefined });
      return enviar(res, 200, lead);
    }

    if (req.method === 'GET' && url.pathname === '/leads') {
      const lista = todosLeads()
        .map(({ ultimasRespostas, ...l }) => l)
        .sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
      return enviar(res, 200, lista);
    }

    enviar(res, 404, { erro: 'rota não encontrada' });
  } catch (err) {
    console.error('servidor:', err);
    enviar(res, 500, { erro: 'erro interno' });
  }
});

servidor.requestTimeout = 180_000;
servidor.listen(config.porta, () => {
  console.log(`atendimento ouvindo na porta ${config.porta} (modelo ${config.modelo}, modo ${config.modo}, cotar preços: ${config.cotarPrecos})`);
  if (!config.token) console.warn('ATENDIMENTO_TOKEN não definido: todas as chamadas serão recusadas.');
});
