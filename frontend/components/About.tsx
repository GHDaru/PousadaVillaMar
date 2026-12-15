
import React from 'react';
import { BRAND } from '../constants';
import { Bed, Users, Shield, Briefcase } from 'lucide-react';

const About: React.FC = () => {
  return (
    <section id="sobre" className="py-24 bg-villa-shell relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          <div className="lg:w-1/2 relative">
            <div className="grid grid-cols-2 gap-4">
              <img src="/fotos/foto13fachada.jpeg" alt="Fachada da Pousada Villa & Mar com sacada longa e grade frontal" className="rounded-2xl shadow-md mt-8 w-full aspect-[3/4] object-cover" />
              <img src="/fotos/foto03copa.jpeg" alt="Sala de estar integrada com copa, cozinha e sofás" className="rounded-2xl shadow-md w-full aspect-[3/4] object-cover" />
            </div>
            {/* Decoration Element */}
            <div className="absolute -z-10 -bottom-8 -left-8 w-64 h-64 bg-villa-sea/10 rounded-full blur-3xl"></div>
          </div>
          
          <div className="lg:w-1/2">
            <span className="text-villa-sea uppercase tracking-widest text-sm font-bold mb-4 block">Nossa Essência</span>
            <h2 className="text-4xl md:text-5xl font-bold text-villa-deep mb-8 leading-tight">
              Uma casa bem cuidada, <br/>
              <span className="font-serif italic font-normal">feita com carinho para você.</span>
            </h2>
            <p className="text-slate-600 text-lg leading-relaxed mb-8">
              A Villa & Mar fica na Enseada, em São Francisco do Sul, a 350 m da praia. Temos duas casas no mesmo terreno: a casa da frente, com cinco quartos e áreas de convivência, e a casa dos fundos, com suíte, quarto familiar, kitinete e hostel. Wi-Fi gratuito, cozinha completa para os hóspedes, garagem e área de redes. Aceitamos pets. Funcionamos o ano inteiro, conforme disponibilidade.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="flex gap-4">
                <div className="bg-white p-3 rounded-xl shadow-sm h-fit text-villa-sea">
                  <Users size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-villa-deep mb-1">Para Famílias</h4>
                  <p className="text-sm text-slate-500">Espaço e diversão garantida para criar memórias inesquecíveis nas férias.</p>
                </div>
              </div>
              
              <div className="flex gap-4">
                <div className="bg-white p-3 rounded-xl shadow-sm h-fit text-villa-sea">
                  <Briefcase size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-villa-deep mb-1">Para quem trabalha remoto</h4>
                  <p className="text-sm text-slate-500">De março a novembro, coliving a partir de uma semana, com Wi-Fi e silêncio para trabalhar perto do mar.</p>
                </div>
              </div>
            </div>

            <div className="mt-12 p-6 bg-villa-sand/50 rounded-2xl border border-villa-sand flex items-center gap-6">
              <div className="text-center">
                <p className="text-villa-deep font-serif italic text-xl">"{BRAND.slogan}"</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
