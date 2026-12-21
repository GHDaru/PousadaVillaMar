// Acomodações da pousada. Os ids são os mesmos do site (frontend/constants.tsx
// e frontend/api/disponibilidade.js), para o calendário bater.

export type UnidadeId =
  | 'ubatuba'
  | 'enseada'
  | 'capri'
  | 'itaguacu'
  | 'saudade'
  | 'forte'
  | 'calixto'
  | 'saofrancisco'
  | 'prainha'
  | 'prainha_cama'
  | 'casa'
  | 'casafundos';

export interface Unidade {
  id: UnidadeId;
  nome: string;
  /** Pessoas que cabem */
  capacidade: number;
  descricao: string;
  /** id da unidade na resposta de /api/disponibilidade do site */
  calendario: string;
}

export const UNIDADES: Unidade[] = [
  { id: 'ubatuba', nome: '01 Ubatuba', capacidade: 3, calendario: 'ubatuba', descricao: 'Quarto triplo (casal + solteiro), ventilador de teto, banheiro compartilhado. Casa da frente.' },
  { id: 'enseada', nome: '02 Suíte Enseada', capacidade: 3, calendario: 'enseada', descricao: 'Suíte (casal + solteiro), ar-condicionado, TV, banheiro privativo. Casa da frente.' },
  { id: 'capri', nome: '03 Capri', capacidade: 3, calendario: 'capri', descricao: 'Quarto triplo (casal + solteiro), ar-condicionado, banheiro compartilhado. Casa da frente.' },
  { id: 'itaguacu', nome: '04 Itaguaçu', capacidade: 3, calendario: 'itaguacu', descricao: 'Quarto triplo (casal + solteiro), ventilador de teto, banheiro compartilhado. Casa da frente.' },
  { id: 'saudade', nome: '05 Saudade', capacidade: 3, calendario: 'saudade', descricao: 'Quarto triplo (casal + solteiro), ventilador de teto, banheiro compartilhado. Casa da frente.' },
  { id: 'forte', nome: 'Suíte Forte', capacidade: 4, calendario: 'forte', descricao: 'Suíte no 2º andar da casa dos fundos: casal + beliche, ar-condicionado, banheiro privativo.' },
  { id: 'calixto', nome: 'Quarto Calixto', capacidade: 4, calendario: 'calixto', descricao: 'Quarto no 2º andar da casa dos fundos: casal + beliche, ventilador, banheiro compartilhado.' },
  { id: 'saofrancisco', nome: 'Kitinete São Francisco', capacidade: 2, calendario: 'saofrancisco', descricao: 'Kitinete no 1º andar da casa dos fundos: quarto de casal, cozinha própria, sala com TV, lavanderia e banheiro privativo.' },
  { id: 'prainha_cama', nome: 'Hostel Prainha (cama avulsa)', capacidade: 1, calendario: 'prainha', descricao: 'Uma cama no quarto compartilhado de 6 camas (3 beliches), com tomada e armário individuais, ventilador, banheiro compartilhado.' },
  { id: 'prainha', nome: 'Hostel Prainha (quarto inteiro)', capacidade: 6, calendario: 'prainha', descricao: 'O quarto do hostel inteiro, 6 camas em 3 beliches, para um grupo.' },
  { id: 'casa', nome: 'Casa da frente inteira', capacidade: 15, calendario: 'casa', descricao: 'Os 5 quartos da casa da frente (Ubatuba, Enseada, Capri, Itaguaçu, Saudade), cozinha completa, sala, garagem. Para grupos.' },
  { id: 'casafundos', nome: 'Casa dos fundos inteira', capacidade: 16, calendario: 'casafundos', descricao: 'Kitinete, Suíte Forte, Calixto e o hostel. Só quando nada dos fundos está reservado. Para grupos.' },
];

export const unidadePorId = (id: string) => UNIDADES.find((u) => u.id === id);
