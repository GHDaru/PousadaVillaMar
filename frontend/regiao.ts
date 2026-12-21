// Personaliza o site para quem chega pelos anúncios regionais.
// Use ?regiao=curitiba ou ?regiao=canoinhas no link do anúncio
// (também reconhece utm_campaign que contenha "curitiba" ou "canoinhas").

export type RegiaoId = 'curitiba' | 'canoinhas';

export interface Regiao {
  id: RegiaoId;
  chamada: string;
  rota: string;
  mensagemWhatsapp: string;
}

export const REGIOES: Record<RegiaoId, Regiao> = {
  curitiba: {
    id: 'curitiba',
    chamada: 'Saindo de Curitiba? A praia fica a cerca de 2h30 de carro.',
    rota: 'De Curitiba e região: cerca de 185 km pela BR-376 e BR-101 até Joinville, depois BR-280 até São Francisco do Sul.',
    mensagemWhatsapp: 'Olá! Vi o anúncio e vou sair de Curitiba. Gostaria de saber valores e disponibilidade.',
  },
  canoinhas: {
    id: 'canoinhas',
    chamada: 'Saindo de Canoinhas? É só seguir a BR-280 até o mar.',
    rota: 'De Canoinhas e região (Mafra, Rio Negrinho, São Bento do Sul): o caminho todo é pela BR-280, até São Francisco do Sul.',
    mensagemWhatsapp: 'Olá! Vi o anúncio e vou sair de Canoinhas. Gostaria de saber valores e disponibilidade.',
  },
};

export const detectarRegiao = (): Regiao | null => {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const valor = `${params.get('regiao') ?? ''} ${params.get('utm_campaign') ?? ''}`.toLowerCase();
  if (valor.includes('curitiba')) return REGIOES.curitiba;
  if (valor.includes('canoinhas')) return REGIOES.canoinhas;
  return null;
};
