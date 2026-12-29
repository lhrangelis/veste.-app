# Veste. · Android 0.1.2

Seu armário, novas combinações. MVP local para Android em React Native, TypeScript e Expo SDK 58. O armário começa vazio. Fotografe uma peça por vez e confirme a sugestão da IA antes de usá-la em um look.

[**Retomar o projeto · contexto e pendências**](CONTEXTO.md) · [Documentação](docs/README.md) · [Versões](CHANGELOG.md) · [Teste Android](docs/qa/android.md) · [Todas as telas](docs/telas/v0.1.2)

<img src="docs/telas/v0.1.2/04-inicio.png" alt="Look do Dia" width="30%"> <img src="docs/telas/v0.1.2/05-armario.png" alt="Guarda-roupa" width="30%"> <img src="docs/telas/v0.1.2/06-contexto.png" alt="Ocasião" width="30%">

Capturas da prévia web móvel com fotos sintéticas do protótipo. Não são capturas de um aparelho Android.

## Novidades da 0.1.2

- **O dia inteiro conta.** A máxima entre a saída e a volta entra na escolha. Uma manhã fria com tarde quente pede peças leves e uma camada.
- **Ocasiões com regras próprias.** Academia, Praia e Barzinho deixam de receber a mesma lista.
- **Motivo honesto.** O app avisa quando as peças são mais casuais do que a ocasião pede.
- **“Nunca sugerir” preciso.** “Lã” não bloqueia mais blazer nem laranja.
- **Cadastro mais rápido.** Aquecimento e formalidade já vêm sugeridos pelo tipo de peça.

<img src="docs/telas/v0.1.2/13-maxima-do-dia.png" alt="Máxima do dia na tela de clima" width="30%"> <img src="docs/telas/v0.1.2/14-aviso-de-formalidade.png" alt="Aviso de peças casuais para um casamento" width="30%">

A 0.1.1 trouxe armário mais seguro e reconhecimento melhor. [Veja o histórico](docs/historico/v0.1.1.md).

Medições e limites em [QA](docs/qa/android.md). Lista completa em [Versões](CHANGELOG.md).

## Testar com Expo Go

Use Node.js 24, npm e Expo Go Android compatível com SDK 58. No Windows, abra **Iniciar.cmd**. Para instalação manual na raiz do clone, execute:

```sh
npm ci
npm start
```

Conecte computador e celular à mesma rede de confiança. No Expo Go, leia o QR do terminal. Use **Previa.cmd** ou `npm run web` para a prévia no computador. Os dados da web são separados dos do celular.

1. Crie um perfil local e escolha preferências. Não há login remoto.
2. Fotografe uma camiseta, uma calça aberta e um calçado, ou um vestido e um calçado. Use fundo contrastante e deixe as bordas livres. Revise tipo, cor, aquecimento e recorte.
3. Abra **Montar look**, defina ocasião, cidade e horários, toque em **Consultar previsão** e confira a cidade retornada. Sem internet, preencha saída, mínima, máxima e chuva. Toque em **Ver combinações**.
4. Adicione mais peças para variar. Fixe, troque, avalie e registre o uso. Em Planejamento, informe uma data. A agenda salva a combinação atual, sem refazer a previsão para o futuro.

## Limites

O classificador por silhueta tem onze classes, uma delas (bermuda) treinada só com simulações. Quando fica em dúvida, pede a categoria. Ainda pode confundir peças dobradas, fotos com pessoas ou fundos irregulares. Cores e remoção de fundo usam processamento de pixels. O ranking é baseado em regras. Os dados ficam no dispositivo, sem cópia remota. A consulta meteorológica é manual e a última previsão salva pode ficar desatualizada.

## Desenvolvimento

`npm test`, `npm run typecheck`, `npm run lint`, `npx expo-doctor` e `npx expo export --platform android`. Ver [build e configuração](docs/execucao/android.md) antes de usar EAS.
