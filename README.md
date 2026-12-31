# Veste. · Android 0.24.0

Seu armário, novas combinações. MVP local para Android em React Native, TypeScript e Expo SDK 58. O armário começa vazio. Fotografe uma peça por vez e confirme a sugestão da IA antes de usá-la em um look.

[**Retomar o projeto · contexto e pendências**](CONTEXTO.md) · [Documentação](docs/README.md) · [Versões](CHANGELOG.md) · [Teste Android](docs/qa/android.md) · [Todas as telas](docs/telas)

<img src="docs/telas/v0.9.11/03-inicio.png" alt="Look do Dia" width="30%"> <img src="docs/telas/v0.9.11/04-armario.png" alt="Guarda-roupa" width="30%"> <img src="docs/telas/v0.9.0/06-contexto.png" alt="Ocasião" width="30%">

Capturas da prévia web móvel com fotos sintéticas do protótipo. Não são capturas de um aparelho Android.

## Novidades da 0.24.0

Versão de teste, só na branch `teste-gemini`.

- **O Gemini, IA do Google, reconhece a peça pela foto real** e monta looks quando você pede.
- Vem desligado. Para ligar, abra o **Perfil**, crie uma chave gratuita no Google AI Studio e cole no app. **Nunca coloque a chave no código ou no GitHub.**
- Com ele ligado, as fotos vão para o Google. Fotografe só a roupa. As capturas abaixo usam respostas simuladas.

<img src="docs/telas/v0.24.0/01-perfil.png" alt="Ligar o Gemini no Perfil" width="30%"> <img src="docs/telas/v0.24.0/02-revisao.png" alt="Peça preenchida pelo Gemini" width="30%"> <img src="docs/telas/v0.24.0/03-ideia.png" alt="Look sugerido pelo Gemini" width="30%">

As versões anteriores estão no [histórico](CHANGELOG.md).

Medições e limites em [QA](docs/qa/android.md). Lista completa em [Versões](CHANGELOG.md).

## Testar com Expo Go

Use Node.js 24, npm e Expo Go Android compatível com SDK 58. No Windows, abra **Iniciar.cmd**. Para instalação manual na raiz do clone, execute:

```sh
npm ci
npm start
```

Conecte computador e celular à mesma rede de confiança. No Expo Go, leia o QR do terminal. Use **Previa.cmd** ou `npm run web` para a prévia no computador. Os dados da web são separados dos do celular.

1. Crie um perfil local e escolha preferências. Não há login remoto.
2. Fotografe uma camiseta, uma calça aberta e um calçado, ou um vestido e um calçado. Use fundo contrastante e deixe as bordas livres. Revise tipo, cor e aquecimento.
3. Abra **Montar look**, defina ocasião, cidade e horários, toque em **Consultar previsão** e confira a cidade retornada. Sem internet, preencha saída, mínima, máxima e chuva. Toque em **Ver combinações**.
4. Adicione mais peças para variar. Fixe, troque, avalie e registre o uso. Em Planejamento, toque em um dia do calendário para agendar a combinação atual. A agenda confere a previsão dos próximos 16 dias e avisa se o look não combina. Ali também fica a mala de viagem.
5. Em **Perfil**, faça um backup antes de trocar de aparelho ou limpar dados.

## Limites

O classificador por silhueta tem onze classes, uma delas (bermuda) treinada só com simulações. Quando fica em dúvida, pede a categoria. Ainda pode confundir peças dobradas, fotos com pessoas ou fundos irregulares. Cores e remoção de fundo usam processamento de pixels. O ranking é baseado em regras. Os dados ficam no dispositivo, sem cópia remota. O backup é manual e o arquivo não tem senha. A consulta meteorológica é manual e o Início avisa quando a última previsão salva é de outro dia.

## Desenvolvimento

`npm test`, `npm run typecheck`, `npm run lint`, `npx expo-doctor` e `npx expo export --platform android`. Ver [build e configuração](docs/execucao/android.md) antes de usar EAS.
