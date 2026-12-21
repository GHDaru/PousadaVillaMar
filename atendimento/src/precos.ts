// Tabela de preços e regras de estadia, copiadas do padrão aprovado pelo Darú
// em 14 e 15/12/2026 (artefato "Temporada Villa&Mar", config/temporadas e
// config/regras). Os valores são LÍQUIDOS (o que a pousada recebe).
// Quando a tabela mudar, mude aqui e rode `npm test`.

import type { UnidadeId } from './unidades.js';

export type Nivel = 'altissima' | 'alta' | 'media_alta' | 'media' | 'media_baixa' | 'baixa';

export const NIVEIS: Record<Nivel, { nome: string; ajuste: number; fds: number }> = {
  altissima: { nome: 'Altíssima', ajuste: 50, fds: 0 },
  alta: { nome: 'Alta', ajuste: 20, fds: 10 },
  media_alta: { nome: 'Média alta', ajuste: 0, fds: 20 },
  media: { nome: 'Média', ajuste: -15, fds: 20 },
  media_baixa: { nome: 'Média baixa', ajuste: -30, fds: 20 },
  baixa: { nome: 'Baixa', ajuste: -40, fds: 20 },
};

interface Periodo {
  ini: string;
  fim: string; // inclusivo (última noite do período)
  nivel: Nivel;
  nome?: string;
}

// Ordem importa: o primeiro período que contém a noite vence.
// Feriados vêm antes dos períodos longos que os contêm.
export const PERIODOS: Periodo[] = [
  { ini: '2027-02-05', fim: '2027-02-09', nivel: 'alta', nome: 'Carnaval' },
  { ini: '2027-03-25', fim: '2027-03-28', nivel: 'alta', nome: 'Páscoa' },
  { ini: '2027-05-27', fim: '2027-05-30', nivel: 'media_alta', nome: 'Corpus Christi' },
  { ini: '2027-09-04', fim: '2027-09-08', nivel: 'media_alta', nome: 'Feriado de 7 de setembro' },
  { ini: '2027-10-09', fim: '2027-10-12', nivel: 'media_alta', nome: 'Feriado de 12 de outubro' },
  { ini: '2027-10-30', fim: '2027-11-02', nivel: 'media_alta', nome: 'Feriado de Finados' },
  { ini: '2027-11-13', fim: '2027-11-15', nivel: 'media_alta', nome: 'Feriado de 15 de novembro' },
  { ini: '2026-12-16', fim: '2026-12-25', nivel: 'alta', nome: 'Natal' },
  { ini: '2026-12-26', fim: '2027-01-02', nivel: 'altissima', nome: 'Réveillon' },
  { ini: '2027-01-03', fim: '2027-01-09', nivel: 'alta' },
  { ini: '2027-01-10', fim: '2027-02-14', nivel: 'media_alta' },
  { ini: '2027-02-15', fim: '2027-03-24', nivel: 'media' },
  { ini: '2027-03-29', fim: '2027-04-30', nivel: 'media_baixa' },
  { ini: '2027-05-01', fim: '2027-07-07', nivel: 'baixa' },
  { ini: '2027-07-08', fim: '2027-07-31', nivel: 'media_baixa', nome: 'Férias de julho' },
  { ini: '2027-08-01', fim: '2027-10-31', nivel: 'baixa' },
  { ini: '2027-11-01', fim: '2027-11-30', nivel: 'media_baixa' },
  { ini: '2027-12-01', fim: '2027-12-17', nivel: 'media' },
];

export const CARNAVAL = { ini: '2027-02-05', fim: '2027-02-09', extra: 15 };

/** Quarto padrão (Ubatuba, Itaguaçu, Saudade) na média alta, líquido */
export const BASE = 250;

/** Fator de cada unidade sobre o quarto padrão */
export const FATORES: Partial<Record<UnidadeId, number>> = {
  ubatuba: 1,
  itaguacu: 1,
  saudade: 1,
  capri: 1.1,
  enseada: 1.25,
  forte: 1.2,
  calixto: 0.9,
  saofrancisco: 1.5,
  prainha_cama: 0.4,
};

const QUARTOS_FRENTE: UnidadeId[] = ['ubatuba', 'enseada', 'capri', 'itaguacu', 'saudade'];

/**
 * Noites em que o preço não é automático: Réveillon é vendido em pacote
 * (Darú prefere 5 dias, 4 diárias de 30/12 a 03/01) e a Susana fecha.
 */
export const NOITES_SEM_COTACAO = { ini: '2026-12-29', fim: '2027-01-02', motivo: 'Réveillon: vendemos em pacote, a Susana passa o valor' };

const DIA_MS = 86_400_000;
export const somaDias = (iso: string, n: number) =>
  new Date(Date.parse(iso + 'T00:00:00Z') + n * DIA_MS).toISOString().slice(0, 10);
export const diaDaSemana = (iso: string) => new Date(iso + 'T00:00:00Z').getUTCDay(); // 0 = domingo

export function noitesEntre(chegada: string, saida: string): string[] {
  const noites: string[] = [];
  for (let d = chegada; d < saida; d = somaDias(d, 1)) noites.push(d);
  return noites;
}

export function periodoDaNoite(noite: string): Periodo | null {
  return PERIODOS.find((p) => noite >= p.ini && noite <= p.fim) ?? null;
}

const dentro = (d: string, faixa: { ini: string; fim: string }) => d >= faixa.ini && d <= faixa.fim;
const arred = (v: number) => Math.round(v);

/** Preço líquido de uma noite numa unidade, ou null se não houver regra */
export function precoDaNoite(unidade: UnidadeId, noite: string): number | null {
  const periodo = periodoDaNoite(noite);
  if (!periodo) return null;
  const nivel = NIVEIS[periodo.nivel];
  const carnaval = dentro(noite, CARNAVAL);
  const fimDeSemana = [5, 6].includes(diaDaSemana(noite)); // noites de sexta e sábado

  const precoQuarto = (id: UnidadeId) => {
    const fator = FATORES[id];
    if (fator == null) return null;
    let v = BASE * fator * (1 + nivel.ajuste / 100);
    if (carnaval) v *= 1 + CARNAVAL.extra / 100;
    else if (fimDeSemana && id !== 'prainha_cama') v *= 1 + nivel.fds / 100;
    return v;
  };

  if (unidade === 'casa') {
    const soma = QUARTOS_FRENTE.reduce((t, id) => t + (precoQuarto(id) ?? 0), 0);
    const ajusteCasa = carnaval ? 10 : periodo.nivel === 'alta' || periodo.nivel === 'altissima' ? 20 : -10;
    return arred(soma * (1 + ajusteCasa / 100));
  }
  if (unidade === 'prainha') {
    const cama = precoQuarto('prainha_cama');
    return cama == null ? null : arred(cama * 5); // 6 camas pelo preço de 5
  }
  const v = precoQuarto(unidade);
  return v == null ? null : arred(v);
}

export interface Cotacao {
  unidade: UnidadeId;
  noites: { noite: string; valor: number; temporada: string }[];
  total: number;
}

export type ResultadoCotacao = { ok: true; cotacao: Cotacao } | { ok: false; motivo: string };

export function cotar(unidade: UnidadeId, chegada: string, saida: string): ResultadoCotacao {
  const noites = noitesEntre(chegada, saida);
  if (!noites.length) return { ok: false, motivo: 'datas inválidas (saída precisa ser depois da chegada)' };
  if (noites.some((n) => dentro(n, NOITES_SEM_COTACAO))) return { ok: false, motivo: NOITES_SEM_COTACAO.motivo };
  const linhas: Cotacao['noites'] = [];
  for (const n of noites) {
    const valor = precoDaNoite(unidade, n);
    if (valor == null) return { ok: false, motivo: 'sem tabela de preço para essas datas ou essa acomodação; a Susana passa o valor' };
    linhas.push({ noite: n, valor, temporada: NIVEIS[periodoDaNoite(n)!.nivel].nome });
  }
  return { ok: true, cotacao: { unidade, noites: linhas, total: linhas.reduce((t, l) => t + l.valor, 0) } };
}

/**
 * Estadia mínima e dias sem entrada/saída, como aplicado no Airbnb em
 * 21/12/2026. O mínimo vale pelo dia de chegada.
 */
export function regrasDeEstadia(unidade: UnidadeId, chegada: string, saida: string): string[] {
  const avisos: string[] = [];
  const noites = noitesEntre(chegada, saida).length;
  const cama = unidade === 'prainha_cama';
  const semEntradaSaida = { ini: '2026-12-31', fim: '2027-01-02' };

  let minimo = 1;
  let porque = '';
  if (dentro(chegada, { ini: '2026-12-24', fim: '2026-12-25' })) {
    minimo = 2;
    porque = 'chegadas em 24 e 25/12';
  } else if (dentro(chegada, { ini: '2026-12-28', fim: '2026-12-30' })) {
    const hostel = unidade === 'prainha' || unidade === 'prainha_cama';
    if (hostel && chegada === '2026-12-28') minimo = 1;
    else {
      minimo = cama ? 5 : 4;
      porque = 'chegadas perto do Réveillon';
    }
  } else if (dentro(chegada, { ini: '2027-01-03', fim: '2027-01-31' })) {
    minimo = 3;
    porque = 'chegadas em janeiro (alta temporada)';
  } else if (chegada >= '2027-02-01' && [5, 6].includes(diaDaSemana(chegada))) {
    minimo = 2;
    porque = 'chegadas na sexta ou no sábado';
  }
  if (noites < minimo) avisos.push(`Mínimo de ${minimo} noites para ${porque}.`);
  if (dentro(chegada, semEntradaSaida) || dentro(saida, semEntradaSaida))
    avisos.push('Não há entrada nem saída em 31/12, 01/01 e 02/01 (pacote de Réveillon).');
  return avisos;
}
