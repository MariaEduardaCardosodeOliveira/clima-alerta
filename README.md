# Clima Alerta

App de preparação e resposta a eventos climáticos extremos para Apucarana e o Paraná.
Nasceu depois do temporal de 21/09/2026 (rajadas de 124,9 km/h).

Nome provisório. Feito com React Native + Expo SDK 58 (Expo Router).

## Como rodar no iPhone

1. Instale as dependências: `npm install`
2. Rode: `npx expo start`
3. Abra o app **Expo Go** no iPhone e leia o QR code com a câmera.

O celular e o computador precisam estar na mesma rede Wi-Fi.

## O que tem

- **Início** com a temperatura e a previsão por hora. Muda sozinha para o **modo alerta** (fundo escuro, 3 passos, botões grandes) quando há alerta oficial no seu bairro.
- **Mapa do tempo** animado com camadas de chuva, vento e calor e linha do tempo de dias e horas.
- **Família**: botão "Estou bem" por SMS (funciona sem internet) ou WhatsApp, com localização.
- **Clima**: agora, detalhes (sensação, vento, rajada, umidade, UV), 24 horas e 7 dias.
- **Ajuda** (cartão no Início): pontos de lona, abrigo e saúde, e ligação para 199 e 193.
- **Kit** personalizado para a casa.
- Primeiro uso sem cadastro, previsão de 7 dias, relatar problema na rua, registrar estragos com PDF, tela sem internet e ajustes (texto grande, modo escuro).
- Modo demonstração que simula um alerta (link no fim da tela Início).

## De onde vêm os dados

| Dado | Fonte | Observação |
| --- | --- | --- |
| Previsão e grade do mapa | [Open-Meteo](https://open-meteo.com) | Grátis para uso não comercial |
| Alertas oficiais | [INMET](https://alertas2.inmet.gov.br) (`apiprevmet3.inmet.gov.br/avisos/ativos`) | Filtra pelo polígono do aviso ou pelo código IBGE |
| Radar de chuva | [RainViewer](https://www.rainviewer.com/api.html) | Últimas 2 h, uso pessoal/educacional, zoom máx. 7 |
| Mapa de fundo | Esri (Dark Gray Canvas, sem chave) | Via Leaflet dentro de uma WebView |

Tudo que o app baixa fica salvo no celular e aparece mesmo sem internet.

## Limites conhecidos (versão 0.1)

- Os avisos chegam quando o app é aberto ou volta para a tela. Aviso com o app fechado precisa de servidor próprio (próxima versão). O alerta da Defesa Civil por cell broadcast já chega sem app.
- Relatos da comunidade ficam no celular e são compartilhados pelo WhatsApp. Um mural entre vizinhos precisa de servidor.
- Pontos de ajuda são os do temporal de 22/09/2026 e ficam marcados para confirmar.

## Desenvolvimento

```bash
npm test          # testes (Jest)
npm run typecheck # checagem de tipos
```

Estrutura: `src/app` (telas), `src/components`, `src/data` (regras puras, testadas), `src/services` (APIs), `src/state` (estado e cache), `src/theme` (padrão visual).
