
import { Wifi, Wind, Home, Utensils, PawPrint, Car } from 'lucide-react';
import { Amenity, Room } from './types';

export const BRAND = {
  name: 'Pousada e Hostel Villa & Mar',
  slogan: 'Aconchego de casa, a poucos passos do mar.',
  tagline: 'A 350 m da praia da Enseada, em São Francisco do Sul. Quartos para casal, família e grupo, hostel e casas inteiras para grupos.',
  address: 'Rua Jaguaruna, 244, Ubatuba, São Francisco do Sul - SC',
  contact: 'Susana Moreira',
  phone: '(47) 99262-2233',
  phoneFormatted: '+5547992622233',
  checkIn: '13:00',
  checkOut: '11:00',
};

export const whatsappLink = (texto?: string) =>
  `https://wa.me/${BRAND.phoneFormatted.replace(/\D/g, '')}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

export const LOGO_SVG = (className?: string) => (
  <svg viewBox="0 0 200 100" className={className || "w-full h-full"} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Stylized House */}
    <path d="M40 70V45L70 30L100 45V70H40Z" className="fill-villa-deep" />
    <rect x="62" y="55" width="16" height="15" className="fill-white" />
    {/* Waves */}
    <path d="M20 75C40 65 60 85 80 75C100 65 120 85 140 75" className="stroke-villa-sea" strokeWidth="4" strokeLinecap="round" />
    <path d="M30 82C50 72 70 92 90 82C110 72 130 92 150 82" className="stroke-villa-sea opacity-60" strokeWidth="4" strokeLinecap="round" />
    {/* Minimal Sun */}
    <circle cx="110" cy="25" r="10" className="fill-villa-gold opacity-80" />
    <line x1="110" y1="10" x2="110" y2="5" className="stroke-villa-gold" strokeWidth="2" />
    <line x1="125" y1="25" x2="130" y2="25" className="stroke-villa-gold" strokeWidth="2" />
    <line x1="120" y1="15" x2="124" y2="11" className="stroke-villa-gold" strokeWidth="2" />
  </svg>
);

export const AMENITIES: Amenity[] = [
  {
    icon: <Wifi className="w-6 h-6" />,
    title: 'Wi-Fi gratuito',
    description: 'Internet em toda a pousada, boa para quem precisa trabalhar.'
  },
  {
    icon: <Utensils className="w-6 h-6" />,
    title: 'Cozinha completa',
    description: 'Geladeira, fogão, forno, micro-ondas, air fryer e utensílios para os hóspedes. Churrasqueira mediante combinação.'
  },
  {
    icon: <Wind className="w-6 h-6" />,
    title: 'Ar ou ventilador',
    description: 'Suítes Enseada e Forte e o quarto Capri têm ar-condicionado. Os demais quartos têm ventilador.'
  },
  {
    icon: <Home className="w-6 h-6" />,
    title: 'Sala, redes e convivência',
    description: 'Sala com TV e mesa, área de redes e espaço para reunir o grupo.'
  },
  {
    icon: <Car className="w-6 h-6" />,
    title: 'Garagem',
    description: 'Garagem no térreo da casa da frente.'
  },
  {
    icon: <PawPrint className="w-6 h-6" />,
    title: 'Pet friendly',
    description: 'Seu pet é bem-vindo. Combine com a gente antes da reserva.'
  }
];

export const INFO_GERAIS = [
  'Pagamento por Pix, cartão ou dinheiro',
  'Não servimos café da manhã',
  'Fumar só nas áreas externas',
  'Sem estrutura de acessibilidade',
  'Check-in a partir das 13h, check-out até 11h',
];

const F = (n: string) => `/fotos/${n}`;

export const AIRBNB_CASA_FRENTE = 'https://www.airbnb.com.br/rooms/1574971972320007707';

export const ROOMS: Room[] = [
  {
    id: 'ubatuba',
    airbnbUrl: 'https://www.airbnb.com.br/rooms/1577701985478063999',
    casa: 'frente',
    name: '01 Ubatuba',
    description: 'Quarto triplo com cama de casal e cama de solteiro. Banheiro compartilhado.',
    isSuite: false,
    features: ['Casal + solteiro (até 3 pessoas)', 'Ventilador de teto', 'Banheiro compartilhado', 'Wi-Fi'],
    imageUrl: F('foto05Quarto 5.jpeg'),
    images: [F('foto05Quarto 5.jpeg'), F('foto10banheiro superior.jpeg')],
  },
  {
    id: 'enseada',
    airbnbUrl: 'https://www.airbnb.com.br/rooms/1577496625832142262',
    casa: 'frente',
    name: '02 Suíte Enseada',
    description: 'Suíte com cama de casal e cama de solteiro, banheiro privativo, ar-condicionado e TV.',
    isSuite: true,
    features: ['Casal + solteiro (até 3 pessoas)', 'Ar-condicionado', 'TV', 'Banheiro privativo', 'Wi-Fi'],
    imageUrl: F('foto07suite.jpeg'),
    images: [F('foto07suite.jpeg'), F('foto09banheiro inferior.jpeg')],
  },
  {
    id: 'capri',
    airbnbUrl: 'https://www.airbnb.com.br/rooms/1577709261261094364',
    casa: 'frente',
    name: '03 Capri',
    description: 'Quarto triplo com cama de casal e cama de solteiro e ar-condicionado. Banheiro compartilhado.',
    isSuite: false,
    features: ['Casal + solteiro (até 3 pessoas)', 'Ar-condicionado', 'Banheiro compartilhado', 'Wi-Fi'],
    imageUrl: F('foto04Quarto 3.jpeg'),
    images: [F('foto04Quarto 3.jpeg'), F('foto10banheiro superior.jpeg')],
  },
  {
    id: 'itaguacu',
    airbnbUrl: 'https://www.airbnb.com.br/rooms/1577719684425718870',
    casa: 'frente',
    name: '04 Itaguaçu',
    description: 'Quarto triplo com cama de casal e cama de solteiro. Banheiro compartilhado.',
    isSuite: false,
    features: ['Casal + solteiro (até 3 pessoas)', 'Ventilador de teto', 'Banheiro compartilhado', 'Wi-Fi'],
    imageUrl: F('foto05Quarto 5.jpeg'),
    images: [F('foto05Quarto 5.jpeg'), F('foto10banheiro superior.jpeg')],
  },
  {
    id: 'saudade',
    airbnbUrl: 'https://www.airbnb.com.br/rooms/1577524765430860187',
    casa: 'frente',
    name: '05 Saudade',
    description: 'Quarto triplo com cama de casal e cama de solteiro. Banheiro compartilhado.',
    isSuite: false,
    features: ['Casal + solteiro (até 3 pessoas)', 'Ventilador de teto', 'Banheiro compartilhado', 'Wi-Fi'],
    imageUrl: F('foto05Quarto 5.jpeg'),
    images: [F('foto05Quarto 5.jpeg'), F('foto10banheiro superior.jpeg')],
  },
  {
    id: 'saofrancisco',
    casa: 'fundos',
    name: 'Kitinete São Francisco',
    description: 'No 1º andar da casa dos fundos: quarto de casal, cozinha, sala com TV, lavanderia e banheiro privativo.',
    isSuite: true,
    features: ['Cama de casal', 'Cozinha própria', 'Sala com TV', 'Lavanderia', 'Banheiro privativo', 'Ventilador'],
    imageUrl: F('foto01exterior.jpeg'),
    images: [F('foto01exterior.jpeg')],
  },
  {
    id: 'forte',
    airbnbUrl: 'https://www.airbnb.com.br/rooms/1835899619309817507',
    casa: 'fundos',
    name: 'Suíte Forte',
    description: 'No 2º andar da casa dos fundos: cama de casal e beliche, banheiro privativo e ar-condicionado.',
    isSuite: true,
    features: ['Casal + beliche (até 4 pessoas)', 'Ar-condicionado', 'Banheiro privativo', 'Wi-Fi'],
    imageUrl: F('foto01exterior.jpeg'),
    images: [F('foto01exterior.jpeg')],
  },
  {
    id: 'calixto',
    casa: 'fundos',
    name: 'Quarto Calixto',
    description: 'No 2º andar da casa dos fundos: cama de casal e beliche, ventilador e banheiro compartilhado.',
    isSuite: false,
    features: ['Casal + beliche (até 4 pessoas)', 'Ventilador', 'Banheiro compartilhado', 'Wi-Fi'],
    imageUrl: F('foto01exterior.jpeg'),
    images: [F('foto01exterior.jpeg')],
  },
  {
    id: 'prainha',
    airbnbUrl: 'https://www.airbnb.com.br/rooms/1835960842637642644',
    casa: 'fundos',
    name: 'Hostel Prainha',
    description: 'Quarto compartilhado com 6 camas em 3 beliches. Cada cama tem tomada e armário individuais. Dá para reservar por cama ou o quarto inteiro.',
    isSuite: false,
    features: ['6 camas em 3 beliches', 'Tomada e armário por cama', 'Ventilador', 'Banheiro compartilhado', 'Cozinha compartilhada no térreo'],
    imageUrl: F('foto01exterior.jpeg'),
    images: [F('foto01exterior.jpeg')],
  },
];
