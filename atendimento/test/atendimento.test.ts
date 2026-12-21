import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.PASTA_DADOS = fs.mkdtempSync(path.join(os.tmpdir(), 'atend-'));
process.env.ESPERA_MS = '50';
process.env.PAUSA_HUMANO_HORAS = '24';

const { processarMensagem, registrarMensagemDaAtendente } = await import('../src/atendimento.js');
const { buscarLead } = await import('../src/leads.js');

const chamadas: any[] = [];
const falso = async (e: any) => {
  chamadas.push(e);
  const quer = e.mensagens.join(' ');
  return {
    texto: `resposta ${chamadas.length}`,
    sessionId: 'sessao-1',
    encaminhamento: /reservar/.test(quer) ? { motivo: 'reserva', resumo: 'Quer reservar o Capri de 21 a 24/12' } : undefined,
  };
};

before(() => { chamadas.length = 0; });

test('ignora contato que não veio do anúncio', async () => {
  const r = await processarMensagem({ telefone: '5547911110000', texto: 'Oi Susana, tudo bem?' }, falso);
  assert.deepEqual(r, { responder: false, motivo: 'fora_do_escopo' });
  assert.equal(chamadas.length, 0);
});

test('atende quem chega pela mensagem do anúncio e guarda a sessão', async () => {
  const r = await processarMensagem({ telefone: '5541922220000', texto: 'Olá! Vi o anúncio e vou sair de Curitiba.', nome: 'Ana' }, falso);
  assert.equal(r.responder, true);
  const lead = buscarLead('5541922220000')!;
  assert.equal(lead.origem, 'curitiba');
  assert.equal(lead.sessionId, 'sessao-1');
});

test('atende conversa marcada como anúncio pelo WhatsApp mesmo sem o texto', async () => {
  const r = await processarMensagem({ telefone: '5547933330000', texto: 'Oi', anuncio: true }, falso);
  assert.equal(r.responder, true);
});

test('segunda mensagem retoma a mesma sessão', async () => {
  const n = chamadas.length;
  await processarMensagem({ telefone: '5541922220000', texto: 'Tem vaga no Natal?' }, falso);
  assert.equal(chamadas[n].sessionId, 'sessao-1');
});

test('junta mensagens seguidas numa resposta só', async () => {
  const n = chamadas.length;
  const [a, b] = await Promise.all([
    processarMensagem({ telefone: '5541922220000', texto: 'Somos 3' }, falso),
    new Promise((r) => setTimeout(r, 10)).then(() => processarMensagem({ telefone: '5541922220000', texto: 'e um cachorro' }, falso)),
  ]);
  assert.equal(a.responder, false);
  assert.equal(b.responder, true);
  assert.deepEqual(chamadas[n].mensagens, ['Somos 3', 'e um cachorro']);
});

test('eco da resposta do bot não pausa; mensagem da Susana pausa', async () => {
  const lead = buscarLead('5541922220000')!;
  const eco = registrarMensagemDaAtendente('5541922220000', lead.ultimasRespostas.at(-1)!);
  assert.equal(eco.pausado, false);
  const humano = registrarMensagemDaAtendente('5541922220000', 'Oi Ana, aqui é a Susana!');
  assert.equal(humano.pausado, true);
  const r = await processarMensagem({ telefone: '5541922220000', texto: 'Oi Susana' }, falso);
  assert.deepEqual(r, { responder: false, motivo: 'com_atendente' });
});

test('encaminhamento para reserva pausa o bot e devolve o resumo', async () => {
  const r = await processarMensagem({ telefone: '5541944440000', texto: 'Vi o anúncio, quero reservar o Capri' }, falso);
  assert.equal(r.responder, true);
  if (r.responder) {
    assert.equal(r.encaminhar, true);
    assert.match(r.resumo!, /Capri/);
  }
  assert.equal(buscarLead('5541944440000')!.status, 'humano');
});
