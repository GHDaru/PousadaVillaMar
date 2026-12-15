
import React from 'react';
import Logo from './Logo';
import { BRAND } from '../constants';

const Footer: React.FC = () => {
  return (
    <footer className="bg-villa-deep text-white py-16">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2">
            <Logo className="h-10 mb-6" textColorClass="text-white" />
            <p className="text-white/60 max-w-sm mb-8 leading-relaxed italic">
              "Pousada e Hostel Villa & Mar – Aconchego de casa, a 350 m do mar."
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-lg mb-6 text-villa-gold">Navegação</h4>
            <ul className="space-y-4 text-white/70">
              <li><a href="#inicio" className="hover:text-white transition-colors">Início</a></li>
              <li><a href="#sobre" className="hover:text-white transition-colors">A Pousada</a></li>
              <li><a href="#quartos" className="hover:text-white transition-colors">Acomodações</a></li>
              <li><a href="#disponibilidade" className="hover:text-white transition-colors">Disponibilidade</a></li>
              <li><a href="#localizacao" className="hover:text-white transition-colors">Localização</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-lg mb-6 text-villa-gold">Contatos</h4>
            <ul className="space-y-4 text-white/70">
              <li className="flex flex-col">
                <span className="text-xs uppercase opacity-50">Telefone</span>
                <span className="font-bold text-white">{BRAND.phone}</span>
              </li>
              <li className="flex flex-col">
                <span className="text-xs uppercase opacity-50">Pagamento</span>
                <span className="font-bold text-white">Pix, cartão ou dinheiro</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-sm text-white/40 gap-4">
          <p>© {new Date().getFullYear()} Pousada e Hostel Villa & Mar. Todos os direitos reservados.</p>
          <p>Enseada, São Francisco do Sul - SC</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
