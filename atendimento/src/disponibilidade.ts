// Lê a disponibilidade publicada pelo site (GET /api/disponibilidade, que lê
// os calendários do Airbnb e do Booking). O site cobre só os próximos 45 dias,
// então datas além disso voltam como "sem informação".

import { config } from './config.js';
import { noitesEntre } from './precos.js';

export interface Disponibilidade {
  atualizadoEm: string;
  datas: string[];
  unidades: { id: string; nome: string; lido: boolean; falhas: number; ocupadas: string[] }[];
}

export type Situacao = 'livre' | 'ocupado' | 'sem_informacao';

let cache: { quando: number; dados: Disponibilidade } | null = null;
const CACHE_MS = 10 * 60 * 1000;

export async function lerDisponibilidade(): Promise<Disponibilidade | null> {
  if (!config.siteUrl) return null;
  if (cache && Date.now() - cache.quando < CACHE_MS) return cache.dados;
  try {
    const r = await fetch(new URL('/api/disponibilidade', config.siteUrl), { signal: AbortSignal.timeout(15_000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const dados = (await r.json()) as Disponibilidade;
    if (!Array.isArray(dados?.unidades)) throw new Error('resposta inesperada');
    cache = { quando: Date.now(), dados };
    return dados;
  } catch (err) {
    console.error('disponibilidade: falha ao ler o site:', err);
    return cache?.dados ?? null;
  }
}

export function situacao(dados: Disponibilidade | null, calendario: string, chegada: string, saida: string): Situacao {
  if (!dados) return 'sem_informacao';
  const u = dados.unidades.find((x) => x.id === calendario);
  if (!u || !u.lido || u.falhas > 0) return 'sem_informacao';
  const noites = noitesEntre(chegada, saida);
  if (noites.some((n) => !dados.datas.includes(n))) return 'sem_informacao';
  return noites.some((n) => u.ocupadas.includes(n)) ? 'ocupado' : 'livre';
}
