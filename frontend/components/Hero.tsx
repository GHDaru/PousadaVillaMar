
import React from 'react';
import { BRAND, whatsappLink } from '../constants';
import { ChevronDown } from 'lucide-react';
import { detectarRegiao } from '../regiao';

// Chamada da campanha de fim de ano (anúncios de Natal e janeiro).
// Some sozinha depois de 18/01/2027.
const chamadaDeVagas = (hoje: Date): string | null => {
  const dia = hoje.toISOString().slice(0, 10);
  if (dia <= '2026-12-25') return 'Ainda temos vagas no Natal e em janeiro';
  if (dia <= '2027-01-18') return 'Ainda temos vagas em janeiro';
  return null;
};

const Hero: React.FC = () => {
  const regiao = detectarRegiao();
  const chamadaVagas = chamadaDeVagas(new Date());
  return (
    <section id="inicio" className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/fotos/foto00capa.jpeg"
          alt="Pôr do sol na praia da Enseada, com o mar refletindo o sol e pessoas na areia"
          className="w-full h-full object-cover brightness-75 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-white/90"></div>
      </div>

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <span className="inline-block text-white uppercase tracking-[0.3em] text-xs md:text-sm font-semibold mb-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
          Enseada • São Francisco do Sul • SC
        </span>
        <h1 className="text-3xl md:text-4xl lg:text-5xl text-white font-bold mb-4 drop-shadow-lg leading-snug animate-in fade-in slide-in-from-bottom-4 duration-1000">
          Pousada e Hostel <span className="italic font-normal">Villa &amp; Mar</span>
        </h1>
        <p className="text-white text-base md:text-lg font-light mb-8 max-w-2xl mx-auto drop-shadow-md animate-in fade-in slide-in-from-bottom-6 duration-1000">
          {BRAND.tagline}
        </p>
        {chamadaVagas && (
          <p className="inline-block bg-villa-sea text-white font-bold text-sm md:text-base px-5 py-2 rounded-full mb-3 shadow-lg mx-1">
            {chamadaVagas}
          </p>
        )}
        {regiao && (
          <p className="inline-block bg-white/90 text-villa-deep font-semibold text-sm md:text-base px-5 py-2 rounded-full mb-8 shadow-lg">
            {regiao.chamada}
          </p>
        )}
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <a 
            href="#quartos" 
            className="bg-villa-deep text-white px-8 py-3 rounded-full font-bold text-base hover:bg-villa-sea hover:scale-105 transition-all shadow-xl"
          >
            Ver Quartos
          </a>
          <a 
            href={whatsappLink(regiao?.mensagemWhatsapp ?? 'Olá! Gostaria de saber valores e disponibilidade.')}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/20 backdrop-blur-md text-white border border-white/30 px-8 py-3 rounded-full font-bold text-base hover:bg-white/30 transition-all"
          >
            Chamar no WhatsApp
          </a>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 animate-bounce">
        <ChevronDown size={32} />
      </div>
    </section>
  );
};

export default Hero;
