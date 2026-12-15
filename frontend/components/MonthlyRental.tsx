import React from 'react';
import { Laptop, MessageCircle } from 'lucide-react';
import { whatsappLink } from '../constants';

const MonthlyRental: React.FC = () => {
  return (
    <section id="coliving" className="py-24 bg-villa-shell">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="inline-flex items-center gap-2 bg-villa-deep text-white px-6 py-2 rounded-full text-sm font-bold uppercase tracking-widest">
              <Laptop size={16} />
              Março a novembro
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-villa-deep mb-6 font-serif">
            Coliving perto do mar
          </h2>
          <p className="text-xl text-slate-600 leading-relaxed mb-4">
            Na baixa temporada, de março a novembro, oferecemos estadias de coliving a partir de uma semana, com Wi-Fi, cozinha compartilhada e ambiente tranquilo para trabalhar perto do mar.
          </p>
          <p className="text-lg text-slate-600 leading-relaxed mb-10">
            Estadias menores que uma semana seguem a diária normal da pousada. Fale com a gente pelo WhatsApp para valores semanais e mensais.
          </p>
          <a
            href={whatsappLink('Olá! Gostaria de saber valores do coliving (semanal ou mensal).')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 bg-villa-deep text-white py-4 px-10 rounded-full font-bold hover:bg-villa-sea transition-colors"
          >
            <MessageCircle size={20} />
            Consultar valores
          </a>
        </div>
      </div>
    </section>
  );
};

export default MonthlyRental;
