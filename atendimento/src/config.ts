// Configuração lida das variáveis de ambiente (veja .env.example).
import path from 'node:path';

const bool = (v: string | undefined, padrao: boolean) => (v == null || v === '' ? padrao : /^(1|true|sim|yes)$/i.test(v));

export const config = {
  porta: Number(process.env.PORTA ?? 8080),
  /** Segredo que o n8n manda no cabeçalho X-Atendimento-Token */
  token: process.env.ATENDIMENTO_TOKEN ?? '',
  /** Site com /api/disponibilidade (PR 41) */
  siteUrl: process.env.SITE_URL ?? 'https://www.pousadavillaemar.com.br',
  modelo: process.env.MODELO ?? 'claude-opus-5-5',
  esforco: (process.env.ESFORCO ?? 'low') as 'low' | 'medium' | 'high',
  /** Cota pela tabela de 14/12 (decidido pelo Darú em 21/12/2026). false: encaminha o preço para a Susana */
  cotarPrecos: bool(process.env.COTAR_PRECOS, true),
  /** Multiplica o valor líquido da tabela (ex.: 1.1 para somar 10%) */
  fatorPreco: Number(process.env.FATOR_PRECO ?? 1),
  /**
   * Quem o bot atende. "anuncio": só conversas que começam com a mensagem dos
   * anúncios (ou que o WhatsApp marca como vindas de anúncio). "todos": qualquer
   * contato novo. O número é o da Susana, então o padrão é "anuncio".
   */
  modo: (process.env.MODO ?? 'anuncio') as 'anuncio' | 'todos',
  gatilho: new RegExp(process.env.GATILHO ?? 'vi o an[uú]ncio', 'i'),
  /** Horas que o bot fica calado depois que a Susana escreve na conversa */
  pausaHumanoHoras: Number(process.env.PAUSA_HUMANO_HORAS ?? 24),
  /** Espera para juntar mensagens seguidas do hóspede numa resposta só */
  esperaMs: Number(process.env.ESPERA_MS ?? 4000),
  nomeAtendente: process.env.NOME_ATENDENTE ?? 'Susana',
  pastaDados: path.resolve(process.env.PASTA_DADOS ?? './dados'),
};
