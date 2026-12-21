// Função serverless da Vercel: GET /api/disponibilidade
//
// Lê os calendários iCal do Airbnb e do Booking NO SERVIDOR e devolve só as
// noites ocupadas de cada acomodação. Os links privados dos calendários ficam
// em variáveis de ambiente da Vercel e nunca chegam ao navegador.
//
// Variáveis de ambiente (Vercel > Settings > Environment Variables).
// Cada uma aceita um ou mais links, separados por espaço, vírgula ou quebra de linha:
//   ICAL_CASA        casa da frente inteira
//   ICAL_UBATUBA     quarto 01
//   ICAL_ENSEADA     quarto 02 (suíte)
//   ICAL_CAPRI       quarto 03
//   ICAL_ITAGUACU    quarto 04
//   ICAL_SAUDADE     quarto 05
//   ICAL_FORTE       suíte Forte
//   ICAL_CALIXTO     quarto Calixto
//   ICAL_SAOFRANCISCO kitinete São Francisco
//   ICAL_PRAINHA     um link por cama do hostel (a noite só fica "lotada"
//                    quando todas as camas listadas estão ocupadas)
//   Casa dos fundos inteira: sem link próprio; livre só quando kitinete,
//   Forte, Calixto e todas as camas do hostel estão livres.
//
// A resposta fica em cache na CDN da Vercel por 1 hora (s-maxage=3600), então o
// site relê os calendários no máximo de hora em hora, bem mais que 2 vezes ao dia.

export const UNIDADES = [
  { id: 'casa', nome: 'Casa da frente inteira', env: 'ICAL_CASA' },
  { id: 'ubatuba', nome: '01 Ubatuba', env: 'ICAL_UBATUBA', grupo: 'frente' },
  { id: 'enseada', nome: '02 Suíte Enseada', env: 'ICAL_ENSEADA', grupo: 'frente' },
  { id: 'capri', nome: '03 Capri', env: 'ICAL_CAPRI', grupo: 'frente' },
  { id: 'itaguacu', nome: '04 Itaguaçu', env: 'ICAL_ITAGUACU', grupo: 'frente' },
  { id: 'saudade', nome: '05 Saudade', env: 'ICAL_SAUDADE', grupo: 'frente' },
  { id: 'forte', nome: 'Suíte Forte', env: 'ICAL_FORTE', grupo: 'fundos' },
  { id: 'calixto', nome: 'Quarto Calixto', env: 'ICAL_CALIXTO', grupo: 'fundos' },
  { id: 'saofrancisco', nome: 'Kitinete São Francisco', env: 'ICAL_SAOFRANCISCO', grupo: 'fundos' },
  { id: 'prainha', nome: 'Hostel Prainha (camas)', env: 'ICAL_PRAINHA', porCama: true, grupo: 'fundos' },
  // Sem calendário próprio: só fica livre quando nada dos fundos está alugado.
  { id: 'casafundos', nome: 'Casa dos fundos inteira', derivada: true },
];

const DIAS = 45;
const DIA_MS = 24 * 60 * 60 * 1000;

const urlsDe = (valor) =>
  String(valor || '')
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter((s) => /^https:\/\//i.test(s));

// Data de hoje no fuso de São Paulo, como YYYY-MM-DD
const hojeSP = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

const somaDias = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * DIA_MS).toISOString().slice(0, 10);

// Converte "20261224" ou "20261224T140000Z" em "2026-12-24"
const dataIcal = (v) => {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(v || '');
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
};

// Parser mínimo de iCal: devolve [{ini, fim}] (fim exclusivo = dia de saída)
export function eventosDoIcal(texto) {
  const linhas = String(texto).replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const eventos = [];
  let atual = null;
  for (const linha of linhas) {
    if (linha.startsWith('BEGIN:VEVENT')) atual = {};
    else if (linha.startsWith('END:VEVENT')) {
      if (atual && atual.ini) {
        const fim = atual.fim && atual.fim > atual.ini ? atual.fim : somaDias(atual.ini, 1);
        eventos.push({ ini: atual.ini, fim });
      }
      atual = null;
    } else if (atual) {
      const i = linha.indexOf(':');
      if (i < 0) continue;
      const chave = linha.slice(0, i).split(';')[0].toUpperCase();
      const valor = linha.slice(i + 1).trim();
      if (chave === 'DTSTART') atual.ini = dataIcal(valor);
      else if (chave === 'DTEND') atual.fim = dataIcal(valor);
    }
  }
  return eventos;
}

async function buscar(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 10000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (calendario pousada)' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const texto = await r.text();
    if (!texto.includes('BEGIN:VCALENDAR')) throw new Error('resposta não é iCal');
    return eventosDoIcal(texto);
  } finally {
    clearTimeout(t);
  }
}

const noitesOcupadas = (eventos, datas) => {
  const s = new Set();
  for (const d of datas) if (eventos.some((e) => d >= e.ini && d < e.fim)) s.add(d);
  return s;
};

export async function montarDisponibilidade(env = process.env) {
  const inicio = hojeSP();
  const datas = Array.from({ length: DIAS }, (_, i) => somaDias(inicio, i));
  const resultado = [];

  await Promise.all(
    UNIDADES.map(async (u) => {
      if (u.derivada) return;
      const urls = urlsDe(env[u.env]);
      if (!urls.length) return;
      const leituras = await Promise.allSettled(urls.map(buscar));
      const ok = leituras.filter((l) => l.status === 'fulfilled').map((l) => l.value);
      const falhas = leituras.length - ok.length;
      let ocupadas;
      // qualquer reserva (até de uma cama só) impede alugar a casa dos fundos inteira
      const algumaOcupada = noitesOcupadas(ok.flat(), datas);
      if (u.porCama) {
        // só lota quando todas as camas lidas estão ocupadas
        const porCama = ok.map((ev) => noitesOcupadas(ev, datas));
        const todasLidas = falhas === 0 && porCama.length > 0;
        ocupadas = new Set(todasLidas ? datas.filter((d) => porCama.every((s) => s.has(d))) : []);
      } else {
        ocupadas = noitesOcupadas(ok.flat(), datas);
      }
      resultado.push({ id: u.id, nome: u.nome, grupo: u.grupo, ocupadas, algumaOcupada, lido: ok.length > 0, falhas });
    }),
  );

  // Casa inteira vendida ocupa os 5 quartos da frente, e qualquer quarto da
  // frente vendido impede alugar a casa inteira.
  const casa = resultado.find((r) => r.id === 'casa');
  const frente = resultado.filter((r) => r.grupo === 'frente');
  if (casa) for (const q of frente) for (const d of casa.ocupadas) q.ocupadas.add(d);
  if (casa) for (const q of frente) for (const d of q.ocupadas) casa.ocupadas.add(d);

  // Casa dos fundos inteira: livre só nas noites em que nenhuma unidade dos
  // fundos (kitinete, Forte, Calixto, nenhuma cama do hostel) está alugada.
  // Conta só as unidades com link cadastrado. Se algum desses calendários não
  // foi lido, não mostra a casa como livre.
  const fundos = resultado.filter((r) => r.grupo === 'fundos');
  const fundosLidos = fundos.every((r) => r.lido && r.falhas === 0);
  if (fundos.length) {
    const ocupadas = new Set();
    for (const r of fundos) for (const d of r.algumaOcupada) ocupadas.add(d);
    resultado.push({ id: 'casafundos', nome: 'Casa dos fundos inteira', ocupadas, lido: fundosLidos, falhas: fundosLidos ? 0 : 1 });
  }

  const ordem = UNIDADES.map((u) => u.id);
  resultado.sort((a, b) => ordem.indexOf(a.id) - ordem.indexOf(b.id));

  return {
    atualizadoEm: new Date().toISOString(),
    datas,
    unidades: resultado.map((r) => ({
      id: r.id,
      nome: r.nome,
      lido: r.lido,
      falhas: r.falhas,
      ocupadas: datas.filter((d) => r.ocupadas.has(d)),
    })),
  };
}

export default async function handler(req, res) {
  try {
    const dados = await montarDisponibilidade();
    const algumaFalha = dados.unidades.some((u) => !u.lido);
    // Com falha, cache curto para tentar de novo logo
    res.setHeader(
      'Cache-Control',
      algumaFalha ? 'public, s-maxage=300, stale-while-revalidate=600' : 'public, s-maxage=3600, stale-while-revalidate=7200',
    );
    res.status(200).json(dados);
  } catch (err) {
    console.error('disponibilidade:', err);
    res.setHeader('Cache-Control', 'no-store');
    res.status(500).json({ erro: 'Não foi possível ler os calendários agora.' });
  }
}
