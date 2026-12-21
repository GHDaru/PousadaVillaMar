# Funções do site (Vercel)

Os arquivos desta pasta rodam como funções serverless na Vercel, no mesmo projeto do site.
Nada aqui guarda segredo no código: tudo vem das variáveis de ambiente.

## Configurar (Vercel > projeto > Settings > Environment Variables)

| Variável | O que colocar |
| --- | --- |
| `ICAL_CASA` | link iCal da casa da frente inteira (Airbnb e Booking, separados por espaço) |
| `ICAL_UBATUBA` | links iCal do quarto 01 |
| `ICAL_ENSEADA` | links iCal da suíte 02 |
| `ICAL_CAPRI` | links iCal do quarto 03 |
| `ICAL_ITAGUACU` | links iCal do quarto 04 |
| `ICAL_SAUDADE` | links iCal do quarto 05 |
| `ICAL_FORTE` | links iCal da suíte Forte |
| `ICAL_CALIXTO` | links iCal do quarto Calixto (quando tiver anúncio) |
| `ICAL_SAOFRANCISCO` | links iCal da kitinete (quando tiver anúncio) |
| `ICAL_PRAINHA` | um link iCal por cama do hostel |
| `CADASTRO_WEBHOOK_URL` | URL do webhook do n8n que recebe o cadastro de hóspedes |
| `CADASTRO_WEBHOOK_TOKEN` | (opcional) segredo que o n8n confere no cabeçalho `X-Webhook-Token` |

Depois de salvar as variáveis, faça um novo deploy (Deployments > Redeploy).
Uma acomodação sem variável simplesmente não aparece na tabela de disponibilidade.

## `GET /api/disponibilidade`

Lê os calendários no servidor e devolve só as noites ocupadas dos próximos 45 dias.
A resposta fica em cache por 1 hora, então o site atualiza a disponibilidade de hora em hora.
Se um calendário falhar, o cache cai para 5 minutos e a função tenta de novo.

## `POST /api/cadastro`

Recebe o formulário de `/cadastro-hospedes`, confere os campos (inclusive o aceite LGPD)
e repassa o JSON para `CADASTRO_WEBHOOK_URL`. O formato está descrito no topo de `cadastro.js`.

O n8n pode mandar o link já preenchido pelo WhatsApp:

```
https://www.pousadavillaemar.com.br/cadastro-hospedes?reserva=HM123&quarto=capri&chegada=2026-12-27&saida=2027-01-02&nome=Ana%20Souza&whatsapp=47999999999
```

Valores aceitos em `quarto`: `casa`, `ubatuba`, `enseada`, `capri`, `itaguacu`, `saudade`, `saofrancisco`, `forte`, `calixto`, `prainha`.
