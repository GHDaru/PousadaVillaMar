# Atendimento automático no WhatsApp (anúncios)

Responde quem chega pelos anúncios de Curitiba e Canoinhas, tira dúvidas,
consulta disponibilidade e passa a conversa para a Susana na hora de reservar.

```
WhatsApp ──> Evolution API ──webhook──> n8n ──> assistente (Claude Agent SDK)
                    ^                    │            │ memória por telefone
                    └──── resposta ──────┘            │ consulta /api/disponibilidade do site
                                          aviso de lead para a Susana
```

## O que ele faz

- **Só atende quem veio do anúncio.** O número é o da Susana, então o bot
  responde apenas conversas que começam com "Vi o anúncio..." (texto que o site
  e os anúncios já mandam, PR 41) ou que o WhatsApp marca como vindas de
  anúncio de clique para WhatsApp. As outras conversas dela ficam intocadas.
  `MODO=todos` faz ele atender qualquer contato novo.
- **Lembra da conversa.** Cada telefone tem uma sessão do Agent SDK, retomada a
  cada mensagem (`resume`). Mensagens seguidas são juntadas numa resposta só.
- **Consulta a disponibilidade** no `/api/disponibilidade` do site (calendários
  do Airbnb e do Booking, próximos 45 dias). Fora disso, diz que a Susana confirma.
- **Valores:** cota pela tabela aprovada em 14/12 (`src/precos.ts`) como valor
  de reserva direta (decisão do Darú em 21/12/2026). Réveillon (noites de 29/12
  a 02/01) não é cotado: é pacote e a Susana fecha. `COTAR_PRECOS=false` faz o
  bot só coletar datas e pessoas e passar o preço para a Susana.
- **Passa para a Susana** quando a pessoa quer reservar, pagar, negociar, grupo
  grande, Réveillon, reclamação ou algo que ele não sabe. Ela recebe um aviso
  com o resumo e o link da conversa, e o bot fica calado ali por
  `PAUSA_HUMANO_HORAS` (padrão 24 h).
- **Se a Susana escrever** na conversa pelo celular, o bot também fica calado.
- **Nunca** confirma reserva, pede pagamento ou documentos.

O assistente só tem duas ferramentas (`consultar_opcoes` e
`encaminhar_para_atendente`); as ferramentas do Claude Code (arquivos,
terminal, web) ficam desligadas.

## Subir

1. Num servidor com Docker (VPS de 2 GB serve): `cp .env.example .env` e preencha.
2. `docker compose up -d`
3. Aponte dois subdomínios com HTTPS para as portas 5678 (n8n) e 8081 (Evolution).
4. **Conectar o WhatsApp:** crie a instância e leia o QR Code com o celular do número:
   ```
   curl -X POST https://EVOLUTION/instance/create -H "apikey: $EVOLUTION_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"instanceName":"villaemar","integration":"WHATSAPP-BAILEYS","qrcode":true}'
   ```
   O QR aparece na resposta e em `https://EVOLUTION/manager`.
5. **n8n:** importe `n8n/atendimento-whatsapp.json` e ative o fluxo. Copie a URL
   de produção do webhook "Evolution: mensagem".
6. **Ligar o webhook da Evolution ao n8n:**
   ```
   curl -X POST https://EVOLUTION/webhook/set/villaemar -H "apikey: $EVOLUTION_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"webhook":{"enabled":true,"url":"https://N8N/webhook/villaemar-evolution","events":["MESSAGES_UPSERT"],"byEvents":false,"base64":false}}'
   ```
7. Teste mandando de outro celular: "Olá! Vi o anúncio e vou sair de Curitiba."

## Testar sem WhatsApp

```
npm install
ANTHROPIC_API_KEY=... npm run conversa   # conversa no terminal, com memória
npm test                                  # regras de preço, estadia e de quem responde
```

## Rotas do serviço (só o n8n chama, com `X-Atendimento-Token`)

| Rota | Para quê |
| --- | --- |
| `POST /mensagem` `{telefone, texto, nome?, anuncio?}` | resposta do bot (`responder`, `texto`, `encaminhar`, `resumo`) |
| `POST /atendente` `{telefone, texto}` | mensagem que saiu do número da pousada: se não for eco do bot, pausa |
| `POST /leads/:telefone/status` `{status}` | `bot` devolve a conversa ao assistente, `humano` tira de vez |
| `GET /leads` | conversas, origem e situação |

## Avisos

- A Evolution usa o WhatsApp Web (Baileys), não a API oficial da Meta. Funciona
  no número que já existe, mas o WhatsApp pode bloquear números que mandam
  mensagem em massa. Aqui o bot só responde quem escreveu primeiro, o que é o
  uso de menor risco. Se um dia for a API oficial, só muda o nó de envio no n8n.
- Ao mudar preços ou regras de estadia, edite `src/precos.ts` e rode `npm test`.
  Ao mudar informações da pousada, edite `src/conhecimento.ts`.
