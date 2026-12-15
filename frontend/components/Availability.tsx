import React, { useEffect, useState } from 'react';
import { Calendar, MessageCircle } from 'lucide-react';
import { whatsappLink } from '../constants';

interface Unidade {
  id: string;
  nome: string;
  lido: boolean;
  falhas: number;
  ocupadas: string[];
}

interface Dados {
  atualizadoEm: string;
  datas: string[];
  unidades: Unidade[];
}

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const diaSemana = (d: string) => new Date(d + 'T12:00:00').getDay();
const fimDeSemana = (d: string) => [5, 6].includes(diaSemana(d));
const ddmm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

const Cabecalho = () => (
  <div className="text-center max-w-3xl mx-auto mb-12">
    <span className="text-villa-sea uppercase tracking-widest text-sm font-bold mb-4 block">Disponibilidade</span>
    <h2 className="text-4xl md:text-5xl font-bold text-villa-deep mb-6">Consulte a disponibilidade</h2>
    <p className="text-slate-600">Noites livres e ocupadas nas próximas semanas, lidas dos nossos calendários do Airbnb e do Booking. Para valores e para confirmar a reserva, fale com a gente pelo WhatsApp.</p>
  </div>
);

const Availability: React.FC = () => {
  const [dados, setDados] = useState<Dados | null>(null);
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'erro'>('carregando');

  const carregar = async () => {
    setEstado('carregando');
    try {
      const r = await fetch('/api/disponibilidade');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const json: Dados = await r.json();
      setDados(json);
      setEstado('ok');
    } catch (err) {
      console.error('Erro ao carregar disponibilidade:', err);
      setEstado('erro');
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const lidas = dados?.unidades.filter((u) => u.lido) ?? [];

  return (
    <section id="disponibilidade" className="py-24 bg-villa-shell">
      <div className="container mx-auto px-4 md:px-8">
        <Cabecalho />

        {estado === 'carregando' && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-villa-sea"></div>
          </div>
        )}

        {/* Sem dados confiáveis, não mostramos tudo livre: mandamos para o WhatsApp */}
        {(estado === 'erro' || (estado === 'ok' && lidas.length === 0)) && (
          <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-2xl mx-auto">
            <p className="text-slate-700 mb-6">Não conseguimos mostrar o calendário agora. Fale com a gente e respondemos com as datas livres.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={whatsappLink('Olá! Gostaria de saber a disponibilidade para as minhas datas.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-villa-deep text-white px-6 py-3 rounded-full font-semibold hover:bg-villa-sea transition-all"
              >
                <MessageCircle size={18} /> Consultar pelo WhatsApp
              </a>
              <button
                onClick={carregar}
                className="px-6 py-3 rounded-full font-semibold border border-slate-300 text-villa-deep hover:border-villa-deep transition-all"
              >
                Tentar de novo
              </button>
            </div>
          </div>
        )}

        {estado === 'ok' && dados && lidas.length > 0 && (
          <>
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-max">
                  <thead>
                    <tr className="bg-villa-deep text-white">
                      <th className="sticky left-0 bg-villa-deep z-10 px-4 py-4 text-left font-bold">
                        <div className="flex items-center gap-2">
                          <Calendar size={18} />
                          Acomodação
                        </div>
                      </th>
                      {dados.datas.map((d) => (
                        <th key={d} className={`px-1 py-3 text-center min-w-[52px] ${fimDeSemana(d) ? 'bg-villa-gold/20' : ''}`}>
                          <div className={`text-xs font-bold ${fimDeSemana(d) ? 'text-villa-gold' : ''}`}>{DIAS_SEMANA[diaSemana(d)]}</div>
                          <div className="text-sm">{ddmm(d)}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lidas.map((u, idx) => {
                      const ocupadas = new Set(u.ocupadas);
                      const fundo = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50';
                      return (
                        <tr key={u.id} className={fundo}>
                          <td className={`sticky left-0 z-10 px-4 py-3 font-semibold text-villa-deep border-r-2 border-villa-shell whitespace-nowrap ${fundo}`}>
                            {u.nome}
                          </td>
                          {dados.datas.map((d) => {
                            const livre = !ocupadas.has(d);
                            return (
                              <td key={d} className={`px-1 py-2 text-center ${fimDeSemana(d) ? 'bg-villa-gold/10' : ''}`}>
                                <div
                                  className={`rounded-lg mx-auto py-2 text-xs font-bold border-2 ${
                                    livre ? 'bg-green-100 text-green-700 border-green-300' : 'bg-red-100 text-red-700 border-red-300'
                                  }`}
                                  title={`${u.nome} · ${ddmm(d)} · ${livre ? 'livre' : 'ocupado'}`}
                                >
                                  {livre ? '✓' : '✗'}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-6 py-6 bg-villa-shell/50 border-t-2 border-villa-shell">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-green-100 border-2 border-green-300 flex items-center justify-center text-green-700 font-bold text-xs">✓</div>
                  <span className="text-sm text-slate-600">Livre</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-red-100 border-2 border-red-300 flex items-center justify-center text-red-700 font-bold text-xs">✗</div>
                  <span className="text-sm text-slate-600">Ocupado</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-villa-gold/20 border-2 border-villa-gold/50"></div>
                  <span className="text-sm text-slate-600">Sexta e sábado</span>
                </div>
              </div>
            </div>

            <p className="text-center text-slate-500 text-sm mt-6">
              Atualizado em {new Date(dados.atualizadoEm).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' })}.
              {' '}No Hostel Prainha, "✓" quer dizer que ainda há cama livre. A reserva só vale depois de confirmada com a gente.
            </p>
          </>
        )}
      </div>
    </section>
  );
};

export default Availability;
