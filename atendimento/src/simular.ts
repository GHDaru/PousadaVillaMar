// Conversa de teste no terminal, sem WhatsApp: `npm run conversa`.
// Usa a mesma memória e as mesmas regras do serviço, com um telefone de teste.
import readline from 'node:readline/promises';
import { processarMensagem } from './atendimento.js';

const telefone = process.env.TELEFONE_TESTE ?? '5541900000000';
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
console.log('Conversa de teste (Ctrl+C para sair). Comece como no anúncio, ex.: "Olá! Vi o anúncio e vou sair de Curitiba."\n');
for (;;) {
  const texto = await rl.question('hóspede> ');
  const r = await processarMensagem({ telefone, texto, nome: 'Teste' });
  if (!r.responder) console.log(`(sem resposta: ${r.motivo})`);
  else {
    console.log(`\npousada> ${r.texto}\n`);
    if (r.encaminhar) console.log(`[encaminhado para a atendente: ${r.motivoEncaminhamento}] ${r.resumo}\n`);
  }
}
