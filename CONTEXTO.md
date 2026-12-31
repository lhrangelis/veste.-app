# Veste. | Contexto para retomar o projeto

**Atualização em 31/12/2026 · MVP v0.24.1 · Android primeiro · Português brasileiro**

> **Branch `teste-gemini`** — 0.24.1, feita a partir da `feature` para experimentar o Gemini no reconhecimento e nos looks. No primeiro teste com chave real, acertou 8 categorias de 8. Um tênis falhou por demora, corrigida nesta versão e à espera de reteste. Falta avaliar os looks. A `feature` e a `main` não mudam até o teste ser aprovado. Detalhes na [história da 0.24.0](docs/historico/v0.24.0.md).

> **Onde paramos** — A `feature` está na 0.23.2, com a câmera confirmada em celular e a foto original preservada. **O reconhecimento foi reprovado em aparelho** na 0.23.1: uma camiseta saiu como “Bolsa” e “Vestido”. Falta escolher o novo modelo. A `main` está na 0.15.0 e ainda tem a falha do look incompleto, corrigida na 0.15.1. Luís testou o cadastro no Chrome em 28/12 e decidiu deixar o celular para depois. Em 31/12, instalou a 0.23.0 em um Moto G6 Plus, Android 9: a câmera não abria e uma camisa sobre a cama não era reconhecida. Desde 29/12, cada versão é testada em APK no BlueStacks, Android 9.
>
> **O que já foi feito.** Uma feature por versão, da 0.2.0 à 0.9.0. Correção dos [achados do BlueStacks](docs/qa/achados-0.9.0.md), da 0.9.1 à 0.9.3. Sugestões S01 a S08, da 0.9.4 à 0.9.11. [Proposta](docs/qa/proposta-0.9.11.md) completa, da 0.9.12 à 0.15.0. Pendências que não dependem de celular, na 0.15.1, na 0.16.0 e na 0.16.1. Segunda [proposta](docs/qa/proposta-0.16.1.md) completa, cinco correções da 0.16.2 à 0.16.6 e sete melhorias da 0.17.0 à 0.23.0. A `feature` foi levada à `main` em 29/12 e em 30/12, e continua sendo a branch de trabalho.
>
> **O que falta.** Testar em um celular físico, com o [roteiro](docs/qa/android.md#pendente-em-android-físico). Guardar uma cópia da pasta Documentos/Veste-chave, que assina o app e fica fora do Git. Não há publicação em loja nem conta remota.

## 1. Retomada em cinco minutos

1. Abra a pasta **`C:\Users\Luís Angelis\Desktop\Projetos Portifolio\veste.-app`**. É o clone correto, ao lado de `meubolso-app`. A pasta anterior `C:\Users\Luís Angelis\Documents\ChatGPT\App Guarda-Roupa` guarda materiais de concepção. Faça alterações no clone do Desktop.
2. Se quiser apenas testar, execute [Iniciar.cmd](Iniciar.cmd). Com computador e Android na mesma rede de confiança, abra o Expo Go compatível com SDK 58 e leia o QR **da execução atual**. O Metro precisa continuar rodando. A porta 8097 foi usada porque 8081 estava ocupada. Endereço, porta e QR podem mudar. O arquivo local `Expo-Go.png` é antigo e ignorado pelo Git.
3. Crie um perfil de teste e cadastre uma camiseta, uma calça aberta e um tênis. Fotografe de cima, com margem e fundo liso contrastante. Confirme categoria, cor e que a foto ficou inteira. Abra **Início**. Deve haver uma combinação com as três peças.
4. Cadastre um segundo calçado e uma jaqueta. Em **Montar look**, escolha Barzinho, saída 20h e volta 0h. Para reproduzir o exemplo, digite 23 °C na saída, mínima 17 °C e chuva 10%. Toque em **Ver combinações**. Confira a camada e os dois calçados alternativos.
5. Favorite um look, marque uso, feche completamente e reabra o projeto. Confira fotos, favoritos e histórico. Anote o resultado na [ficha de teste](#ficha-de-teste).

Sem celular, use [Previa.cmd](Previa.cmd) para explorar a interface web. Os dados do navegador, do Expo Go e do APK são independentes. **Não desinstale, limpe dados ou apague o perfil para resolver um erro de inicialização se houver peças importantes.** Desde a 0.2.0, faça antes um backup em **Perfil › Backup**.

## 2. Instrução pronta para a próxima IA

> Leia CONTEXTO.md na raiz e confira git status, branch, histórico e mudanças posteriores à v0.24.1 antes de editar. Continue o Veste. nesta pasta, em português brasileiro. Trabalhe na branch em uso, uma mudança por versão, e só leve à main quando o Luís pedir. Preserve os dados locais, o design e o funcionamento no Expo Go. Confira docs/qa/android.md e os relatos do Luís. Se ainda não houve teste físico, mantenha esse estado explícito e avance nas verificações independentes. Ao corrigir algo, registre reprodução, teste de regressão e resultado. Atualize este contexto, histórico, changelog e capturas relevantes. Distinga evidência de navegador, emulador e aparelho físico. Veja cada captura antes de publicar. Nunca inclua fotos pessoais, credenciais ou endereços privados nas capturas versionadas.

**Como interpretar este arquivo** — Ele registra o estado conhecido em 30/12. Se houver trabalho posterior, compare com os arquivos atuais e o Git. A especificação inicial descreve a visão completa, inclusive ideias ainda não implementadas. Prioridades e versões futuras abaixo são sugestões para discussão.

## 3. Produto e decisões já tomadas

**Veste. — Seu armário, novas combinações.** A pergunta central é “Com que roupa eu vou?”. O objetivo é ajudar a pessoa a decidir rapidamente usando o que já possui, inclusive quando o clima muda entre a saída e a volta.

- **Público** — Pessoas com rotinas variadas, pouco tempo para escolher e interesse em conforto e reaproveitamento. Não exigir fotos do corpo nem inferir gênero ou tamanho.
- **Escopo escolhido por Luís** — Android primeiro, prioridade no fluxo básico por foto, reconhecimento, clima e personalização. O app roda no Expo Go e em APK gerado neste computador, com o SDK instalado em `C:/veste-android` com a autorização do Luís. Não iniciar build paga ou em nuvem sem nova decisão.
- **Organização** — Usar o MeuBolso como referência de estrutura, documentação, versionamento, scripts e prints. Os repositórios e credenciais são independentes. Não reutilizar segredos, configurações Firebase ou identificadores do MeuBolso.
- **Decisões técnicas do MVP** — Um perfil por instalação, IA de classificação local, Gemini opcional na `teste-gemini`, clima sob demanda por cidade e recomendação por regras. A proposta considerava FastAPI e Supabase. Nenhum dos dois é necessário para esta versão.
- **Design** — Fundo marfim `#FCFBF6`, texto `#252D25`, verde `#38543B`, seleção `#E4ECD9`, superfícies `#F1EFE7`. Títulos DM Serif Display, corpo do sistema, ícones Feather. Fotografias e colagens em destaque, botões arredondados, cinco seções inferiores. O modo escuro, desde a 0.9.0, usa fundo `#1E251F` e verde `#C4E0B1`, com fotos sobre fundo claro.

### Materiais de referência

| Material | Quando consultar |
| --- | --- |
| [README](README.md) e [índice da documentação](docs/README.md) | Instalação e navegação |
| [Especificação original em 19 seções](docs/historico/prototipo/Veste.md) | Personas, wireframes, lógica proposta, arquitetura futura, LGPD, métricas e negócio |
| [Protótipo HTML original](docs/historico/prototipo/Veste.html) | Referência visual com 11 peças simuladas. Abrir o arquivo localmente no navegador |
| [Arquitetura implementada](docs/arquitetura.md) | Fluxo de fotos, clima, inferência e armazenamento |
| [Capturas](docs/telas), uma pasta por versão | Telas com imagens sintéticas. Até a 0.9.0, no navegador. Da 0.9.1 em diante, quase todas no BlueStacks |
| [Execução e APK](docs/execucao/android.md) e [QA Android](docs/qa/android.md) | Como gerar o APK, resultados e testes pendentes |
| [Histórico](docs/historico), um arquivo por versão, e [CHANGELOG](CHANGELOG.md) | Decisões e evolução entregue |

## 4. O que funciona hoje

| Área | Entregue no código | Limite atual |
| --- | --- | --- |
| Perfil | Nome, estilo, sensibilidade térmica, cor preferida e termos a evitar | Sem autenticação, múltiplos perfis ou sincronização |
| Guarda-roupa | Câmera ou galeria, revisão, várias fotos em sequência, troca de foto, grade, busca por palavras, filtros, ordem, edição, exclusão, favorita e quatro situações | Uma peça por foto, até 20 fotos da galeria por vez. Captura física ainda pendente |
| Visão | Sugestão de categoria, nome e cor. Foto original guardada, com remoção do fundo opcional na revisão | Modelo por silhueta. Tecido, caimento e conforto não são inferidos automaticamente |
| Montar look | 14 ocasiões com regras próprias, ajuste de formalidade, cidade, horários, sensação na saída, mínima, máxima e chance de chuva | Horas inteiras. A previsão é consultada por um toque, com escolha entre cidades de mesmo nome |
| Início | Look do Dia, fotos, motivo, outra opção, frio ou calor em um toque, ajuste por fotos com inclusão e retirada de camada e até três acessórios, várias fixações, favorito, recusa e uso | O nome “Look do Dia” não implica atualização automática. O lembrete diário é opcional |
| Planejamento | Agendar combinação de hoje em diante, ver histórico, reabrir ou remover registro. No dia, o look abre o Início e avisa se faltar peça. Uso registrado também em dias passados | Calendário mensal com planejados e usados. Previsão da data em até 16 dias, consultada ao agendar ou por um botão |
| Mala de viagem | Destino, dias e ocasiões. Lista enxuta para marcar, look por dia, aviso de lavagem e envio à agenda | Uma viagem por vez, até 14 dias. Previsão só no Brasil e em 16 dias |
| Peças esquecidas | Lista do que está sem uso há 30 dias ou mais e look com uma delas | Depende de registrar o uso. Prazo único |
| Estatísticas | Peças mais usadas, parte do armário em uso e custo por uso | Depende de registrar o uso e de informar o preço |
| Lembretes | Look do dia no horário escolhido e backup atrasado. Opcionais | Texto fixo. Só no Android, ainda não vistos no 13 ou mais novo |
| Lavanderia | Pergunta após o uso, lista de peças para lavar, liberação individual ou de todas | Não lembra a escolha por peça |
| Backup | Arquivo com peças, fotos, preferências e histórico. Restauração com confirmação | Manual, sem senha. Substitui o armário, não mistura |
| Aparência | Automática, clara ou escura. Ícone próprio | Ícone visto no BlueStacks, não em aparelho |
| Privacidade | Perfil e imagens no dispositivo, exclusão local, localização por cidade digitada | Sem recuperação remota ou criptografia extra do banco. Fotos originais da galeria são independentes |

### Regras que uma alteração precisa preservar

1. O catálogo começa vazio. Nunca misturar as peças de demonstração às do usuário. Uma sugestão sempre aponta para IDs reais da instalação.
2. Exigir parte de cima + parte de baixo + calçado, ou peça única + calçado. Camada e até três acessórios são opcionais, sem dois do mesmo tipo. Respeitar fixação e bloqueios. Excluir peças para lavar, emprestadas ou indisponíveis.
3. Com poucas peças, mostrar o que existe ou explicar o que falta. O motor seleciona até cinco opções e considera até dez candidatos por categoria. A meta de três a cinco não autoriza duplicar ou inventar opções.
4. O ranking considera formalidade, calor, estilo, preferência de cor, resistência à chuva, favoritos, variedade e uso. Abaixo de 19 °C ajustados, prioriza camada. A máxima do período define se as outras peças devem ser leves. A ocasião favorece ou desfavorece peças pelo nome, sem proibir. Chuva a partir de 50% favorece proteção. Considera sete registros de uso e dez recusas recentes, que são eventos, e segura por quatro dias o que foi usado ou está perto na agenda. O motivo de uma recusa ajusta as próximas sugestões, e “quente” ou “pouco quente” vale por 30 dias. Os pesos percentuais da proposta não estão implementados literalmente.
5. Preferência por IA local e controle humano. O modelo sugere, a pessoa corrige. A foto original é a que fica. O recorte é opcional. Não prometer precisão com base no conjunto de treino.

## 5. Mapa técnico

| Arquivo ou pasta | Responsabilidade |
| --- | --- |
| [package.json](package.json), [app.json](app.json), [eas.json](eas.json) | Expo SDK 58, React 19.3, React Native 0.88.2, TypeScript 6, Expo Router. Pacote Android `com.luisangelis.veste`, slug `veste-app`, versão 0.24.1, versionCode 51 |
| [src/app/index.tsx](src/app/index.tsx) e [layout](src/app/_layout.tsx) | Estado, gravação, câmera, navegação, ações e mensagens. Todas as telas compartilham uma rota |
| [src/screens](src/screens) | Uma tela ou caixa por arquivo: `Home`, `Wardrobe`, `Outing` (Montar look), `Planner`, `Profile`, `AddPiece`, `PieceForm`. A moldura fica em `Shell` |
| [src/ui.tsx](src/ui.tsx) | Cores, botões, seletores, campos e colagem |
| [src/domain/looks.ts](src/domain/looks.ts) | Tipos, categorias, estilos, ocasiões, filtros, composição e ordenação |
| [src/domain/search.ts](src/domain/search.ts) e [shelf.ts](src/domain/shelf.ts) | Busca, filtros e ordem do Guarda-roupa |
| [src/domain/review.ts](src/domain/review.ts) e [tela](src/screens/Review.tsx) | Conferência em lote de aquecimento e formalidade |
| [src/domain/wardrobe.ts](src/domain/wardrobe.ts) | Validade de um look salvo e ajuste dos dados quando uma peça muda ou sai |
| [src/domain/rules.ts](src/domain/rules.ts) | Bloqueio por palavra inteira, guia das ocasiões e valores iniciais do cadastro |
| [src/domain/contour.ts](src/domain/contour.ts), [vision.ts](src/domain/vision.ts) e [assets/model.json](assets/model.json) | Contorno da peça, regra de dúvida, inferência local e pesos quantizados. Sem chave de IA |
| [src/domain/gemini.ts](src/domain/gemini.ts), [backend/gemini.ts](src/backend/gemini.ts) e [state/secret.ts](src/state/secret.ts) | Pedidos ao Gemini, conferência das respostas, envio e guarda da chave da pessoa. **Nenhuma chave entra no repositório** |
| [src/backend/photo.ts](src/backend/photo.ts) | Redimensionamento, miniatura, análise e recorte. Executado no cliente |
| [src/backend/weather.ts](src/backend/weather.ts) | Geocodificação e previsão horária Open-Meteo, inclusive virada do dia |
| [src/state/store.ts](src/state/store.ts), [data.ts](src/state/data.ts), [Android](src/state/storage.native.ts) e [web](src/state/storage.ts) | Leitura tolerante a foto ausente, gravação em fila com reversão, SQLite KV nativo e AsyncStorage na web |
| [src/domain/palette.ts](src/domain/palette.ts), [calendar.ts](src/domain/calendar.ts) e [icone.py](scripts/icone.py) | Cores dos temas, calendário e geração do ícone |
| [src/domain/trip.ts](src/domain/trip.ts) e [tela](src/screens/TripPlan.tsx) | Escolha das peças da mala e looks por dia |
| [src/domain/forgotten.ts](src/domain/forgotten.ts) e [tela](src/screens/ForgottenBox.tsx) | Tempo sem uso e resgate de peças |
| [src/domain/adjust.ts](src/domain/adjust.ts) e [tela](src/screens/Adjust.tsx) | Inclusão, troca, retirada e fixação de peças |
| [src/domain/dates.ts](src/domain/dates.ts) e [plan.ts](src/domain/plan.ts) | Datas de calendário e look agendado para o dia |
| [src/domain/laundry.ts](src/domain/laundry.ts) e [tela](src/screens/Laundry.tsx) | Troca entre disponível e para lavar |
| [rest.ts](src/domain/rest.ts), [opinions.ts](src/domain/opinions.ts), [history.ts](src/domain/history.ts), [stats.ts](src/domain/stats.ts) e [outlook.ts](src/domain/outlook.ts) | Pausa entre usos, motivo da recusa, histórico, estatísticas e previsão da agenda |
| [reminders.ts](src/domain/reminders.ts) e [notify.native.ts](src/backend/notify.native.ts) | Lembretes agendados no aparelho |
| [src/state/backup.ts](src/state/backup.ts), [tela](src/screens/Backup.tsx) e [arquivos](src/backend/file.native.ts) | Formato, validação, exportação e restauração do backup |
| [tests/mvp.test.mjs](tests/mvp.test.mjs), [rules.test.mjs](tests/rules.test.mjs), [state.test.mjs](tests/state.test.mjs) e um arquivo por feature | Testes de domínio, das regras de sugestão, das features e de armazenamento com falhas simuladas, com o executor do Node |
| [scripts/treinar.py](scripts/treinar.py) e [scripts/capturas.py](scripts/capturas.py) | Ferramentas de treinamento e geração de capturas para QA |

**Dados persistidos.** A chave `veste-v1` guarda nome, itens sem fotos, contexto, histórico e instante de atualização. Fotos ficam em `photo:<id>` como data URI. Histórico usa IDs, data e ação `use`, `fav`, `no` ou `plan`. Uma recusa pode ter `why` e `piece`. A exclusão de uma peça mantém os registros de uso que citam seu ID e remove favoritos, planos e recusas com ela. Por isso um registro `use` pode ter IDs sem peça. Muitos atributos são índices numéricos. **Não reordenar listas de categoria, situação, estilo ou ocasião sem migração**, pois isso pode mudar o significado dos dados existentes.

A chave `veste-foto` existe só enquanto uma foto está sendo refeita e guarda a peça em edição. **Fotos e IA.** Imagem salva com até 544 px no maior lado, miniatura de análise com até 112 px, silhueta normalizada em 24 × 24 e rede densa 576 → 128 → 11. Com fundo de mais de uma cor, `split` em `contour.ts` agrupa as cores e decide quais são da peça. As onze classes, incluindo bermuda simulada, alimentam seis grupos de uso. A cor vem de histograma e o recorte usa contraste com as bordas. O treinamento usa Fashion-MNIST, com [licença incluída](docs/LICENSE-Fashion-MNIST.txt). O modelo já está no Git. Rodar o treino novamente baixa o conjunto público e sobrescreve os pesos.

**Clima.** A consulta envia o nome da cidade ao geocodificador e as coordenadas do município à previsão. Se houver mais de uma cidade com o nome, a pessoa escolhe pelo estado. Usa fuso local, próxima ocorrência da hora inicial e maior probabilidade de chuva no intervalo. Horas iguais significam 24 h. Prazo de 12 s por requisição. O contexto inicial é um exemplo manual de 23 °C, mínima de 17 °C e 10% de chuva. Confirmar licença, limites e privacidade antes de exploração comercial.

## 6. Ambiente, comandos e verificações

O ambiente usado foi Windows com PowerShell, Git, Node 24.13.1 e npm. Python 3.11 é opcional para scripts auxiliares. O app não requer Python em execução. Em outro computador, clone [lhrangelis/veste.-app](https://github.com/lhrangelis/veste.-app) uma vez. No computador do Luís, use o clone existente.

```powershell
Set-Location "$HOME\Desktop\Projetos Portifolio\veste.-app"
git status -sb
git remote -v
git log -5 --oneline
git fetch origin --tags
git status -sb
```

Se houver trabalho local, preserve-o. Se a árvore estiver limpa e a branch main apenas atrasada, sincronize com `git pull --ff-only`. Use `npm ci` em instalação nova ou ao precisar reconstruir as dependências do lockfile. Para iniciar a sessão Expo, execute `npm start` ou `npm run preview`. Se a porta estiver ocupada, use `npx expo start --go --lan --port 8097` com uma porta livre. Não encerre processos de outro projeto. Ctrl+C interrompe o Metro iniciado nesse terminal.

```powershell
npm test
npm run typecheck
npm run lint
npx expo install --check
npx expo-doctor
npx expo export --platform android
```

**Capturas reproduzíveis.** Usar Chrome, Python e Playwright. O [capturas.py](scripts/capturas.py) grava na pasta da versão de package.json. Atualizar a versão antes, para não sobrescrever capturas anteriores. Depende de textos dos botões e do HTML histórico para produzir as imagens de teste.

```powershell
npx expo export --platform web --output-dir .cache/web
python scripts/capturas.py
```

**Distribuição.** O perfil EAS `qa` prevê APK interno e `production` prevê AAB. Não são usados: o APK sai de `npm run build:apk`, neste computador, assinado com a chave de Documentos/Veste-chave. `npm run build:qa` é uma build remota para uma decisão futura. Ver o [guia](docs/execucao/android.md).

## 7. Evidências e limites dos testes

| Verificação | Resultado registrado |
| --- | --- |
| Testes, TypeScript e ESLint | Na 0.23.0, 195/195, tipagem e lint passaram |
| BlueStacks, Android 9 | APK 0.23.0 com 21/21 na regressão, e um roteiro próprio para cada versão desde a 0.9.1. As atualizações da 0.9.11 para a 0.15.0 da 0.15.0 para a 0.16.0 e da 0.15.0 para a 0.23.0 mantiveram os dados |
| Expo | Na rodada de implementação, dependências compatíveis, Expo Doctor 20/20 e exportações Android Hermes e web concluídas. Metro respondeu ao manifesto e ao pedido do bundle Android |
| Testes de domínio | Base incompleta e peça única, indisponibilidade e fixação, diversidade, camada térmica, chuva/cor/formalidade, rejeição e repetição, madrugada e foto sem contraste |
| Integração externa | O adaptador consultou Curitiba das 20h à 1h com resposta real. O teste automatizado de intervalo usa dados fixos |
| Navegador | Em 28/12, falhas de gravação, foto ausente, reparo e fotos do relato. Em 27/12, Chrome 390 × 844, cadastro e revisão de seis fotos sintéticas, grade, ocasião, favoritos, ajustes, registro de uso, agenda e reabertura após recarga. Favicon web ausente |
| Modelo | Treinado de novo em 28/12 com espelhos, inclinações, pares de calçado e bermudas simuladas. 93,67% nos seis grupos do teste padrão, contra 92,69% do modelo 0.1.0 na mesma medição. Detalhes em [QA](docs/qa/android.md). Não mede desempenho em fotos reais |
| Fotos do protótipo | Acertou quatro de seis grupos inicialmente e cinco de seis após ajuste de contraste na mesma amostra. A camiseta branca melhorou. Calça dobrada virou camisa. A amostra foi usada no ajuste e não mede desempenho em fotos reais |
| Android físico | **Iniciado em 31/12**, Moto G6 Plus, Android 9. A 0.23.0 falhou na câmera e no reconhecimento. Na 0.23.1, a câmera passou e o reconhecimento foi reprovado. Android 13 ou mais novo e velocidade em aparelho continuam em aberto |

### Roteiro de aceite no Android

Use um perfil descartável para ações destrutivas. A ordem abaixo permite interromper e retomar sem perder a sequência.

- [ ] **A01 · Abertura.** Ler QR, criar perfil, escolher estilo e confirmar armário vazio. Verificar botão Voltar e teclado.
- [ ] **A02 · Permissões.** Negar câmera e importar pela galeria. Autorizar, cancelar uma foto e repetir. Conferir se o fluxo continua utilizável.
- [ ] **A03 · Revisão.** Comparar camiseta branca e preta, calça aberta e dobrada, tênis e jaqueta. Testar luz fraca e fundo irregular. Restaurar fundo, corrigir nome, cor e grupo e confirmar que a correção permanece.
- [ ] **A04 · Persistência.** Salvar várias peças em sequência, sair logo após salvar, encerrar e reabrir. Conferir número de peças, imagens, perfil e estados. Interromper uma captura enviando o app ao segundo plano.
- [ ] **A05 · Regras.** Uma camiseta, uma calça e dois tênis devem gerar duas opções. Marcar um tênis para lavar e o outro emprestado deve reduzir para uma e depois zero. Verificar mensagem de falta de calçado. Reativar e testar peça única.
- [ ] **A06 · Controle.** Fixar uma peça, trocar somente o calçado, conferir os demais IDs, bloquear uma cor, rejeitar e limpar recusas. Nenhuma opção deve violar as restrições.
- [ ] **A07 · Clima.** Consultar uma cidade real, conferir município e data. Testar volta após meia-noite, chuva alta, mínima inválida e modo manual sem internet com o app já carregado.
- [ ] **A08 · Memória.** Favoritar, registrar uso, agendar, remover um plano e conferir após reinício. Marcar uma peça indisponível e tentar reabrir um favorito afetado.
- [ ] **A09 · Acessibilidade e desempenho.** Fonte ampliada, TalkBack, tela pequena, câmera em outra orientação e pouco espaço. Medir tempo até primeiro look e tempo por foto.
- [ ] **A10 · Exclusão.** Só em perfil de teste, apagar uma peça, conferir os registros afetados, excluir perfil e reabrir. Verificar ausência de dados antigos.

### Ficha de teste

Copie uma ficha para [docs/qa](docs/qa) por rodada. Não marque um item como aprovado sem observação.

```text
Data, versão e commit:
Modelo do aparelho, Android e Expo Go:
Ambiente (Expo Go / APK / navegador):
Caso A__ e condições iniciais:
Passos exatos:
Resultado esperado:
Resultado observado:
Status (passou / falhou / bloqueado / não executado):
Frequência e impacto:
Print ou log sem informação pessoal:
Correção, commit e resultado do reteste:
```

## 8. Correções e riscos em ordem de prioridade

A classificação abaixo separa o que foi observado do que foi identificado em leitura de código. Salvo indicação na tabela, as sugestões ainda não foram implementadas.

| Prioridade e evidência | Problema | Próxima ação e critério de conclusão |
| --- | --- | --- |
| P0 · Corrigido em 28/12, falta aparelho | Uma foto ausente impedia abrir o perfil inteiro | A peça abre como “Sem foto” e pode ser fotografada de novo. Coberto por testes e conferido no Chrome. Confirmar no SQLite do Android |
| P0 · Corrigido em 28/12, falta aparelho | A tela mudava antes da conclusão de `save()` | A tela espera a gravação, avisa a falha e permite repetir. Falhas desfazem a foto e exclusões interrompidas terminam depois. Testar falta real de espaço e fechamento forçado no Android |
| P1 · Melhorado em 28/12, falta aparelho | Bermuda branca em fundo claro e calçado com bico à direita eram confundidos com bolsa. A calça dobrada agora pede a categoria em vez de errar | Medir em fotos reais independentes, sobretudo roupas brancas, e o tempo de análise no aparelho. Orientar a abrir a peça com margem. Manter edição manual |
| P1 · Corrigido na 0.9.4 e na 0.9.14 | A previsão salva podia ficar velha e o primeiro município podia ser homônimo | O Início avisa quando o clima é de outro dia e atualiza com um toque. Cidades de mesmo nome aparecem com o estado para escolha |
| P1 · Corrigido na 0.14.0, falta aparelho | A grade travava a partir de 100 peças | Medido até 200 peças no BlueStacks. Repetir em aparelho de entrada |
| P1 · Corrigido em 28/12 | “Lã” bloqueava “blazer” e “laranja” | Bloqueio por palavra inteira, coberto por testes. Um bloqueio por atributo continua como ideia |
| P1 · Corrigido em 28/12 | Pico de calor ignorado, 14 ocasiões com só 3 resultados, look casual descrito como formal e bermuda empatada com calça no frio | Cobertos por testes e conferidos no Chrome com previsão simulada. Com 11 nomes do reconhecimento, as ocasiões geraram 13 listas distintas. Faculdade e Viagem coincidem. Avaliar as escolhas com um armário real |
| P2 · Corrigido na 0.16.0 | Peças salvas antes da 0.1.2 mantinham “Médio” e “Casual” | O Guarda-roupa mostra as que o nome contradiz e ajusta várias de uma vez |
| P1 · Testado no BlueStacks, falta aparelho | Salvar em pasta, enviar e abrir o backup usam módulos do Android | Funcionou no emulador. Conferir no celular antes de confiar no backup para dados reais |
| P2 · Calibrar | Pausa de quatro dias entre usos, seis graus para frio ou calor, 30 dias para esquecidas e três usos por calça na mala são valores de projeto | Ajustar com uso real |
| P1 · Corrigido na 0.15.1 | Disponibilidade, troca, fixação e reabertura de favoritos eram conferidas em pontos diferentes, e uma mala incompleta fechava o app | Conferência única em `wardrobe.ts`, com testes que gravam e reabrem a cada passo |
| P2 · Feito na 0.16.1 | Grande parte da interface estava em `src/app/index.tsx` | As telas estão em src/screens. Separar também o estado e as ações continua como ideia |

**Se o celular ainda não estiver disponível**, seguir pelas linhas P1 que não dependem de aparelho. Preservar o formato existente e documentar migração antes de alterá-lo. O campo opcional `trash`, acrescentado em 28/12, não exige migração. Nunca limpar dados reais como estratégia de recuperação.

## 9. Ideias de evolução, ainda sem compromisso de prazo

| Etapa sugerida | Entregas candidatas | Como decidir se valeu a pena |
| --- | --- | --- |
| 0.1.x · Estabilidade | QA físico, persistência recuperável, orientação para fotos, previsão atualizada e mensagens de falha mais claras | Nenhuma perda de cadastro ou uso de peça indisponível nos cenários de aceite |
| Entregue da 0.2.0 à 0.9.0 | Backup, lavanderia, look planejado, ajuste completo, frio ou calor, peças esquecidas, mala, modo escuro, ícone e calendário | Ver os limites em cada [histórico](docs/README.md) |
| Escolha mais rápida | “Surpreenda-me”. Motivos de recusa e filtros combinados já foram entregues | Menos trocas até aceitar, sem aumentar a repetição involuntária |
| Rotina | Aviso opcional com horário, previsão para a data do plano e estatísticas | Mais usos confirmados e maior variedade de peças ao longo de 30 dias |
| Controle dos dados | Lembrete de backup, autenticação opcional e sincronização se houver demanda | Restaurar em outra instalação sem perder IDs, fotos, histórico ou preferências |
| Pesquisa posterior | Descrição livre do rolê em critérios editáveis, assistente de estilo, combinações por textura e estampa, provador virtual opcional e iOS | Validar custo, relevância, acessibilidade e privacidade em pilotos separados |

**Ideias adicionais.** Criar modo “saio em cinco minutos” com um look principal e uma troca, destacar peças que voltaram da lavagem, permitir perfis de conforto por ambiente com ar-condicionado e sugerir combinações inéditas com uma peça esquecida. Um modo viagem poderia avisar quando uma única peça indisponível compromete vários dias.

**Métricas de produto propostas.** Medir tempo até a primeira sugestão com acervo próprio, taxa de revisão manual por categoria, aceitação, usos confirmados, repetição, retenção D7/D30 e proporção de peças usadas. O alvo inicial de mediana de até cinco minutos é hipótese. Ainda não há telemetria implantada. A proposta comercial original sugere freemium e assinatura de R$ 19,90/mês ou R$ 159,90/ano. Não existe cobrança. Manter recomendações comerciais separadas dos looks pessoais.

## 10. Git e rotina de manutenção

Repositório [lhrangelis/veste.-app](https://github.com/lhrangelis/veste.-app), remoto `origin`. O trabalho acontece na `feature`, e a `main` recebe as versões prontas. A tag [v0.1.0](https://github.com/lhrangelis/veste.-app/tree/v0.1.0) aponta para `2406998`, a [v0.1.1](https://github.com/lhrangelis/veste.-app/tree/v0.1.1) para `dd5b66b` e a [v0.1.2](https://github.com/lhrangelis/veste.-app/tree/v0.1.2) para o commit que atualizou versão e documentação dessa entrega.

| Commit | Entrega |
| --- | --- |
| `fb6d633` | Preservação da proposta e capturas históricas |
| `454b19e` | Expo, IA local, clima e motor de looks |
| `cb2c1cc` | Telas, cadastro, recorte, persistência e testes |
| `2406998` | Documentação, prints e QA da primeira versão |
| `91627c3` | 0.1.1: foto ausente e confirmação só após gravar |
| `c479f5e` | 0.1.1: novo treino do reconhecimento |
| `921501a` | 0.1.1: contorno de peças claras e pedido de categoria na dúvida |
| `c9a2881` | 0.1.2: máxima do dia, ocasiões, formalidade e bloqueio por palavra |
| Tags `v0.16.2` a `v0.23.0` | Correções F01 a F05 e melhorias M01 a M07 da segunda proposta, um item por versão, na branch `feature`. A `v0.23.1` corrige câmera e reconhecimento |
| Tags `v0.15.1` a `v0.16.1` | Looks incompletos, conferência de peças em lote e telas em arquivos próprios, na branch `feature` |
| Tags `v0.9.12` a `v0.15.0` | Correções C01 a C04 e recursos R01 a R06 da proposta, um por versão, feitos na branch `feature` e já na `main` |
| Tags `v0.9.1` a `v0.9.11` | Correções P01 a P14 e sugestões S01 a S08 do teste no BlueStacks, feitas na branch `feature` e já na `main` |
| Tags `v0.2.0` a `v0.9.0` | Uma feature por versão, feitas na branch `feature` e já na `main`, com um commit da feature e um da versão |

**Ao encerrar cada sessão**

- [ ] Registrar o que mudou, pendências, decisões e evidências neste arquivo. Distinguir relato do usuário, suspeita técnica e falha reproduzida.
- [ ] Conferir `git diff` e `git status`. Não versionar fotos pessoais, dados de perfil, tokens, QR local, arquivos de assinatura, caches, APKs ou dependências instaladas.
- [ ] Rodar testes, tipagem e lint. Se houver mudança de interface, atualizar as telas na pasta da nova versão e indicar a origem dos prints.
- [ ] Atualizar README, CHANGELOG, documentação técnica, histórico e QA pertinentes. Ao lançar versão, alinhar package.json, lockfile, app.json e versionCode. Criar tag nova após verificar o conteúdo, sem mover tags antigas.
- [ ] Fazer commits claros em português, publicar conforme o fluxo combinado e confirmar a sincronização com o remoto. Não descrever trabalho apenas local como publicado.

**Último ponto de retomada** — O Luís testa no Moto G6 Plus, um passo por vez, guiado pela conversa. O próximo é repetir o cadastro de uma peça na 0.23.1, pela câmera. A decisão de usar Expo Go continua válida. A primeira pergunta útil depois da rodada é em qual etapa A01–A10 o resultado divergiu do esperado.
