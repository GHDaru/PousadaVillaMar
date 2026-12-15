// Função serverless da Vercel: POST /api/cadastro
//
// Recebe o cadastro de hóspedes do site, confere os campos e repassa para um
// webhook (por exemplo, um fluxo do n8n que grava na planilha e manda a
// confirmação pelo WhatsApp via Evolution API).
//
// Variáveis de ambiente:
//   CADASTRO_WEBHOOK_URL    URL do webhook do n8n (obrigatória)
//   CADASTRO_WEBHOOK_TOKEN  segredo opcional, enviado no cabeçalho X-Webhook-Token
//
// Corpo enviado ao webhook (JSON):
// {
//   "tipo": "cadastro_hospedes",
//   "recebidoEm": "2026-12-15T12:00:00.000Z",
//   "reserva": { "codigo", "acomodacao", "chegada", "saida", "origemLink" },
//   "responsavel": { "nome", "whatsapp" },
//   "hospedes": [ { "nome", "documentoTipo", "documento", "nascimento", "cidade", "estado", "pais", "telefone" } ],
//   "consentimentoLgpd": { "aceito": true, "texto", "em" }
// }

const txt = (v, max = 120) => String(v ?? '').trim().slice(0, max);
const data = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');

export function validarCadastro(corpo) {
  const erros = [];
  const r = corpo?.reserva || {};
  const resp = corpo?.responsavel || {};
  const reserva = {
    codigo: txt(r.codigo, 60),
    acomodacao: txt(r.acomodacao, 60),
    chegada: data(r.chegada),
    saida: data(r.saida),
    origemLink: txt(r.origemLink, 60),
  };
  if (!reserva.chegada) erros.push('Informe a data de chegada.');
  if (!reserva.saida) erros.push('Informe a data de saída.');
  if (reserva.chegada && reserva.saida && reserva.saida <= reserva.chegada) erros.push('A saída precisa ser depois da chegada.');

  const responsavel = { nome: txt(resp.nome), whatsapp: txt(resp.whatsapp, 30) };
  if (!responsavel.nome) erros.push('Informe o nome do responsável pela reserva.');
  if (responsavel.whatsapp.replace(/\D/g, '').length < 10) erros.push('Informe um WhatsApp com DDD.');

  const lista = Array.isArray(corpo?.hospedes) ? corpo.hospedes.slice(0, 20) : [];
  const hospedes = lista.map((h) => ({
    nome: txt(h?.nome),
    documentoTipo: ['CPF', 'RG', 'Passaporte', 'Certidão'].includes(h?.documentoTipo) ? h.documentoTipo : 'CPF',
    documento: txt(h?.documento, 30),
    nascimento: data(h?.nascimento),
    cidade: txt(h?.cidade, 80),
    estado: txt(h?.estado, 40),
    pais: txt(h?.pais, 60) || 'Brasil',
    telefone: txt(h?.telefone, 30),
  }));
  if (!hospedes.length) erros.push('Inclua pelo menos um hóspede.');
  hospedes.forEach((h, i) => {
    const n = i + 1;
    if (!h.nome) erros.push(`Hóspede ${n}: informe o nome completo.`);
    if (!h.nascimento) erros.push(`Hóspede ${n}: informe a data de nascimento.`);
    if (!h.documento) erros.push(`Hóspede ${n}: informe o documento.`);
    if (!h.cidade) erros.push(`Hóspede ${n}: informe a cidade de origem.`);
  });

  const c = corpo?.consentimentoLgpd || {};
  if (c.aceito !== true) erros.push('É preciso aceitar o aviso de privacidade.');
  const consentimentoLgpd = { aceito: c.aceito === true, texto: txt(c.texto, 600), em: new Date().toISOString() };

  return { erros, dados: { tipo: 'cadastro_hospedes', recebidoEm: new Date().toISOString(), reserva, responsavel, hospedes, consentimentoLgpd } };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ erro: 'Use POST.' });
  }
  let corpo = req.body;
  if (typeof corpo === 'string') {
    try { corpo = JSON.parse(corpo); } catch { corpo = null; }
  }
  const { erros, dados } = validarCadastro(corpo);
  if (erros.length) return res.status(400).json({ erro: 'Confira os dados.', erros });

  const url = process.env.CADASTRO_WEBHOOK_URL;
  if (!url) {
    console.error('cadastro: CADASTRO_WEBHOOK_URL não configurada');
    return res.status(503).json({ erro: 'Cadastro temporariamente indisponível.' });
  }
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.CADASTRO_WEBHOOK_TOKEN) headers['X-Webhook-Token'] = process.env.CADASTRO_WEBHOOK_TOKEN;
    const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(dados) });
    if (!r.ok) throw new Error('webhook HTTP ' + r.status);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('cadastro:', err);
    return res.status(502).json({ erro: 'Não foi possível enviar agora.' });
  }
}
