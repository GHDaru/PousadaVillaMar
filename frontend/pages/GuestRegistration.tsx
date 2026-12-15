import React, { useMemo, useState } from 'react';
import { UserPlus, Trash2, Send, ShieldCheck, MessageCircle, CheckCircle } from 'lucide-react';
import { ROOMS, whatsappLink } from '../constants';

// Cadastro de hóspedes.
// O n8n pode mandar o link já preenchido pelo WhatsApp, por exemplo:
//   https://www.pousadavillaemar.com.br/cadastro-hospedes?reserva=HM123&quarto=capri&chegada=2026-12-27&saida=2027-01-02&nome=Ana%20Souza&whatsapp=47999999999
// Os dados vão para /api/cadastro, que repassa ao webhook do n8n.

interface Hospede {
  nome: string;
  documentoTipo: 'CPF' | 'RG' | 'Passaporte' | 'Certidão';
  documento: string;
  nascimento: string;
  cidade: string;
  estado: string;
  pais: string;
  telefone: string;
}

const novoHospede = (): Hospede => ({
  nome: '', documentoTipo: 'CPF', documento: '', nascimento: '', cidade: '', estado: '', pais: 'Brasil', telefone: '',
});

const TEXTO_CONSENTIMENTO =
  'Li e concordo com o uso dos meus dados e dos dados dos hóspedes acima pela Pousada Villa & Mar para registro da hospedagem e contato durante a estadia, conforme o aviso de privacidade abaixo.';

const campo = 'w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-villa-sea focus:border-transparent outline-none transition-all bg-white';
const rotulo = 'block text-sm font-medium text-slate-700 mb-1';

const GuestRegistration: React.FC = () => {
  const params = useMemo(() => new URLSearchParams(typeof window !== 'undefined' ? window.location.search : ''), []);
  const dataParam = (k: string) => (/^\d{4}-\d{2}-\d{2}$/.test(params.get(k) || '') ? (params.get(k) as string) : '');

  const [reserva, setReserva] = useState({
    codigo: params.get('reserva') || '',
    acomodacao: ROOMS.some((r) => r.id === params.get('quarto')) ? (params.get('quarto') as string) : '',
    chegada: dataParam('chegada'),
    saida: dataParam('saida'),
  });
  const [responsavel, setResponsavel] = useState({ nome: params.get('nome') || '', whatsapp: params.get('whatsapp') || '' });
  const [hospedes, setHospedes] = useState<Hospede[]>([{ ...novoHospede(), nome: params.get('nome') || '' }]);
  const [aceito, setAceito] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erros, setErros] = useState<string[]>([]);
  const [enviado, setEnviado] = useState(false);

  const mudarHospede = (i: number, k: keyof Hospede, v: string) =>
    setHospedes((lista) => lista.map((h, j) => (j === i ? { ...h, [k]: v } : h)));

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErros([]);
    if (!aceito) {
      setErros(['Para enviar, marque a caixa do aviso de privacidade.']);
      return;
    }
    setEnviando(true);
    try {
      const r = await fetch('/api/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reserva: { ...reserva, origemLink: params.get('origem') || '' },
          responsavel,
          hospedes,
          consentimentoLgpd: { aceito: true, texto: TEXTO_CONSENTIMENTO },
        }),
      });
      const json = await r.json().catch(() => ({}));
      if (r.ok) {
        setEnviado(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErros(json.erros?.length ? json.erros : [json.erro || 'Não foi possível enviar agora.']);
      }
    } catch {
      setErros(['Não foi possível enviar. Verifique sua conexão e tente de novo.']);
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-villa-shell via-white to-villa-sand py-12 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-10 text-center">
          <CheckCircle className="w-14 h-14 text-green-600 mx-auto mb-4" />
          <h1 className="text-3xl font-serif font-bold text-villa-deep mb-3">Cadastro recebido!</h1>
          <p className="text-slate-600 mb-6">Obrigado. Vamos conferir os dados e confirmar pelo WhatsApp. Até breve na Villa & Mar!</p>
          <a href="/" className="text-villa-sea font-semibold underline">Voltar ao site</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-villa-shell via-white to-villa-sand py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-villa-sea/20 p-3 rounded-full">
              <UserPlus className="w-8 h-8 text-villa-deep" />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-bold text-villa-deep">Cadastro de hóspedes</h1>
              <p className="text-slate-600 mt-1">Para agilizar sua chegada, preencha os dados de cada hóspede da reserva. Leva dois minutos.</p>
            </div>
          </div>
        </div>

        <form onSubmit={enviar} className="space-y-6" noValidate={false}>
          {/* Reserva */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-villa-deep mb-4">Reserva</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className={rotulo} htmlFor="resp-nome">Nome do responsável pela reserva</label>
                <input id="resp-nome" className={campo} required autoComplete="name" value={responsavel.nome}
                  onChange={(e) => setResponsavel({ ...responsavel, nome: e.target.value })} />
              </div>
              <div>
                <label className={rotulo} htmlFor="resp-whats">WhatsApp do responsável (com DDD)</label>
                <input id="resp-whats" type="tel" className={campo} required autoComplete="tel" placeholder="(47) 99999-9999" value={responsavel.whatsapp}
                  onChange={(e) => setResponsavel({ ...responsavel, whatsapp: e.target.value })} />
              </div>
              <div>
                <label className={rotulo} htmlFor="chegada">Data de chegada</label>
                <input id="chegada" type="date" className={campo} required value={reserva.chegada}
                  onChange={(e) => setReserva({ ...reserva, chegada: e.target.value })} />
              </div>
              <div>
                <label className={rotulo} htmlFor="saida">Data de saída</label>
                <input id="saida" type="date" className={campo} required min={reserva.chegada || undefined} value={reserva.saida}
                  onChange={(e) => setReserva({ ...reserva, saida: e.target.value })} />
              </div>
              <div>
                <label className={rotulo} htmlFor="acomodacao">Acomodação (se souber)</label>
                <select id="acomodacao" className={campo} value={reserva.acomodacao}
                  onChange={(e) => setReserva({ ...reserva, acomodacao: e.target.value })}>
                  <option value="">Não sei / mais de uma</option>
                  <option value="casa">Casa da frente inteira</option>
                  {ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className={rotulo} htmlFor="codigo">Código da reserva (opcional)</label>
                <input id="codigo" className={campo} placeholder="Airbnb, Booking ou combinado" value={reserva.codigo}
                  onChange={(e) => setReserva({ ...reserva, codigo: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Hóspedes */}
          {hospedes.map((h, i) => (
            <div key={i} className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-villa-deep">Hóspede {i + 1}</h2>
                {hospedes.length > 1 && (
                  <button type="button" onClick={() => setHospedes(hospedes.filter((_, j) => j !== i))}
                    className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50" aria-label={`Remover hóspede ${i + 1}`}>
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className={rotulo} htmlFor={`nome-${i}`}>Nome completo</label>
                  <input id={`nome-${i}`} className={campo} required value={h.nome} onChange={(e) => mudarHospede(i, 'nome', e.target.value)} />
                </div>
                <div>
                  <label className={rotulo} htmlFor={`doctipo-${i}`}>Documento</label>
                  <div className="flex gap-2">
                    <select id={`doctipo-${i}`} className={`${campo} w-36`} value={h.documentoTipo}
                      onChange={(e) => mudarHospede(i, 'documentoTipo', e.target.value)}>
                      <option>CPF</option><option>RG</option><option>Passaporte</option><option value="Certidão">Certidão (criança)</option>
                    </select>
                    <input aria-label="Número do documento" className={campo} required value={h.documento}
                      onChange={(e) => mudarHospede(i, 'documento', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className={rotulo} htmlFor={`nasc-${i}`}>Data de nascimento</label>
                  <input id={`nasc-${i}`} type="date" className={campo} required value={h.nascimento} onChange={(e) => mudarHospede(i, 'nascimento', e.target.value)} />
                </div>
                <div>
                  <label className={rotulo} htmlFor={`cidade-${i}`}>Cidade de origem</label>
                  <input id={`cidade-${i}`} className={campo} required value={h.cidade} onChange={(e) => mudarHospede(i, 'cidade', e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={rotulo} htmlFor={`uf-${i}`}>Estado</label>
                    <input id={`uf-${i}`} className={campo} placeholder="SC" value={h.estado} onChange={(e) => mudarHospede(i, 'estado', e.target.value)} />
                  </div>
                  <div>
                    <label className={rotulo} htmlFor={`pais-${i}`}>País</label>
                    <input id={`pais-${i}`} className={campo} value={h.pais} onChange={(e) => mudarHospede(i, 'pais', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className={rotulo} htmlFor={`tel-${i}`}>Telefone (opcional)</label>
                  <input id={`tel-${i}`} type="tel" className={campo} value={h.telefone} onChange={(e) => mudarHospede(i, 'telefone', e.target.value)} />
                </div>
              </div>
            </div>
          ))}

          <button type="button" onClick={() => setHospedes([...hospedes, novoHospede()])}
            className="w-full py-4 border-2 border-dashed border-villa-sea text-villa-deep font-semibold rounded-lg hover:bg-villa-sea/10 transition-all flex items-center justify-center gap-2">
            <UserPlus className="w-5 h-5" /> Adicionar outro hóspede
          </button>

          {/* LGPD */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" className="mt-1 w-5 h-5 accent-villa-deep" checked={aceito} onChange={(e) => setAceito(e.target.checked)} required />
              <span className="text-slate-700">{TEXTO_CONSENTIMENTO}</span>
            </label>
          </div>

          {erros.length > 0 && (
            <div className="p-4 rounded-lg bg-red-50 text-red-800 border border-red-200" role="alert">
              <ul className="list-disc pl-5 space-y-1">{erros.map((e) => <li key={e}>{e}</li>)}</ul>
              <a href={whatsappLink('Olá! Tive problema para preencher o cadastro de hóspedes.')} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-3 font-semibold underline">
                <MessageCircle className="w-4 h-4" /> Precisa de ajuda? Chame no WhatsApp
              </a>
            </div>
          )}

          <button type="submit" disabled={enviando}
            className="w-full bg-villa-deep text-white py-4 rounded-lg font-semibold hover:bg-villa-sea hover:text-villa-deep transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            <Send className="w-5 h-5" /> {enviando ? 'Enviando...' : 'Enviar cadastro'}
          </button>
        </form>

        <div className="mt-8 bg-villa-sea/10 rounded-lg p-6 border border-villa-sea/30 text-sm text-slate-600">
          <h2 className="flex items-center gap-2 font-semibold text-villa-deep mb-2"><ShieldCheck className="w-5 h-5" /> Aviso de privacidade</h2>
          <p>
            A Pousada Villa & Mar usa estes dados apenas para registrar sua hospedagem e falar com você sobre a estadia.
            Eles não são vendidos nem compartilhados para marketing. Guardamos os dados pelo tempo exigido por lei para meios
            de hospedagem e depois os apagamos. Você pode pedir para ver, corrigir ou apagar seus dados a qualquer momento pelo
            WhatsApp (47) 99262-2233.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GuestRegistration;
