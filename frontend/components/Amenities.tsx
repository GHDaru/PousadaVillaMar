
import React from 'react';
import { AMENITIES, INFO_GERAIS } from '../constants';

const Amenities: React.FC = () => {
  return (
    <section className="py-24 bg-villa-shell">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-villa-deep mb-4">Tudo pensado no seu conforto</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">Estrutura simples e bem cuidada para a sua estadia, perto da praia.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {AMENITIES.map((item, index) => (
            <div key={index} className="bg-white p-10 rounded-[2.5rem] shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-14 h-14 bg-villa-sea/10 text-villa-sea rounded-2xl flex items-center justify-center mb-6 group-hover:bg-villa-sea group-hover:text-white transition-all duration-500">
                {item.icon}
              </div>
              <h4 className="text-xl font-bold text-villa-deep mb-3">{item.title}</h4>
              <p className="text-slate-500 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>

        <ul className="mt-12 flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
          {INFO_GERAIS.map((info) => (
            <li key={info} className="bg-white px-4 py-2 rounded-full border border-slate-200 text-sm text-slate-600">{info}</li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Amenities;
