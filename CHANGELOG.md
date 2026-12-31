# Histórico de versões

## 0.24.1 · 31/12/2026 · Gemini sem travar

[Detalhes e decisões](docs/historico/v0.24.1.md) e [capturas](docs/telas/v0.24.1). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Se o primeiro modelo do Gemini demorar 12 segundos, o segundo entra** e vale a primeira resposta boa. Antes, o primeiro gastava o prazo inteiro e o segundo nem era chamado.
- **O palpite do aparelho não é mais usado com o Gemini ligado.** Ele chamou um tênis de “Camisa”. Agora nome e categoria ficam em branco, com a foto na tela e o botão para tentar de novo.
- Quando os dois modelos falham, o aviso diz o que houve com cada um.
- 221 testes.

## 0.24.0 · 31/12/2026 · Gemini em teste

[Detalhes e decisões](docs/historico/v0.24.0.md) e [capturas](docs/telas/v0.24.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **O Gemini reconhece a peça pela foto real.** Preenche nome, categoria, cor, detalhes, estilo, formalidade, aquecimento e chuva. Você confere antes de salvar.
- **Pedir ideias ao Gemini**, no Início. Ele vê as fotos das peças disponíveis, o clima e a ocasião e devolve até três looks com o motivo.
- **Preencher com o Gemini**, na tela da peça, corrige o que já foi cadastrado.
- **Desligado de fábrica.** Liga no Perfil, com uma chave gratuita criada pela própria pessoa. A chave fica só no aparelho, fora do backup e do código.
- Sem internet ou no limite gratuito, a análise do aparelho e as sugestões por regras continuam.
- Campo **Detalhes**, opcional, para estampa e tecido.
- 217 testes.

## 0.23.2 · 31/12/2026 · A foto real fica guardada

[Detalhes e decisões](docs/historico/v0.23.2.md) e [capturas](docs/telas/v0.23.2). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **A foto é guardada como foi tirada, com o fundo.** Antes, o recorte automático entrava no lugar dela e podia arrancar pedaços da roupa.
- **Remover fundo** continua na revisão, só para quem quiser.
- Vale também para **Trocar foto**. Peças salvas antes com recorte precisam de uma foto nova.
- 200 testes.

## 0.23.1 · 31/12/2026 · Câmera e fotos reais

[Detalhes e decisões](docs/historico/v0.23.1.md) e [capturas](docs/telas/v0.23.1). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **A câmera volta a abrir no Android 9 ou anterior.** Desde a 0.15.0, o APK bloqueava uma permissão que o módulo de câmera exige nesses aparelhos. O Android pede acesso ao armazenamento na primeira foto.
- **O app separa a peça de fundos com mais de uma cor**, como cama, parede, piso e cabos, mesmo com a manga na borda da foto.
- **Sem corte quadrado obrigatório**, que tirava parte da roupa. O app enquadra a peça sozinho, e “Trocar foto” permite cortar à mão.
- **Cores:** amarelo vivo não sai mais como verde, vermelho não sai como rosa, e laranja passou a existir.
- Se a câmera não abrir, a mensagem diz o motivo.
- 200 testes.

## 0.23.0 · 30/12/2026 · Mais de um acessório

[Detalhes e decisões](docs/historico/v0.23.0.md) e [capturas](docs/telas/v0.23.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Até três acessórios por look**, como cinto, relógio e boné. Vale para ajustar, fixar, favoritar, agendar, registrar uso, mala e backup.
- Dois do mesmo tipo, como dois cintos, trocam de lugar em vez de somar.
- No Guarda-roupa, o número de usos não quebra mais em duas linhas.
- As sugestões somam um segundo acessório quando ele é favorito ou a ocasião pede.
- 195 testes.

## 0.22.0 · 30/12/2026 · Filtrar e ordenar

[Detalhes e decisões](docs/historico/v0.22.0.md) e [capturas](docs/telas/v0.22.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Filtrar e ordenar o Guarda-roupa.** Por situação ou favoritas, e por mais recentes, nome, mais usadas ou menos usadas.
- O número de peças encontradas aparece, com um botão para limpar os filtros.
- Durante a busca, os avisos de lavanderia, conferência e esquecidas saem da frente.
- 189 testes.

## 0.21.0 · 30/12/2026 · Ajustar com fotos

[Detalhes e decisões](docs/historico/v0.21.0.md) e [capturas](docs/telas/v0.21.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Ajustar peças mostra as fotos das opções**, com a peça atual marcada. Um toque troca.
- Cada categoria começa com nove peças e tem “Mostrar mais”.
- 186 testes.

## 0.20.0 · 30/12/2026 · Uso em outro dia

[Detalhes e decisões](docs/historico/v0.20.0.md) e [capturas](docs/telas/v0.20.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Registrar o que você usou em um dia passado.** Em Planejamento, escolha o dia no calendário e toque nas peças, mesmo as que estão para lavar.
- **“Usei este look”** em um look agendado cujo dia já chegou.
- Os dois podem ser desfeitos no aviso.
- 186 testes.

## 0.19.0 · 30/12/2026 · Mais vocabulário

[Detalhes e decisões](docs/historico/v0.19.0.md) e [capturas](docs/telas/v0.19.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Mais nomes reconhecidos** no cadastro e nas ocasiões, entre eles scarpin, oxford, alfaiataria, tricô, cardigã, macacão, coturno, cropped, polo, papete e rasteirinha.
- **“Resiste à chuva” é marcado pelo nome** em capa de chuva, galocha, bota de chuva, anorak, guarda-chuva e peças impermeáveis.
- “Manga curta”, “manga longa” e “de frio” ajustam o aquecimento.
- 183 testes.

## 0.18.0 · 30/12/2026 · Várias fotos de uma vez

[Detalhes e decisões](docs/historico/v0.18.0.md) e [capturas](docs/telas/v0.18.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Escolher várias fotos da galeria**, até 20, e revisar uma após a outra, com “Salvar e ver a próxima” e “Pular esta foto”.
- Uma foto ilegível é avisada e não interrompe as outras.
- Duas peças cadastradas no mesmo instante nunca dividem o mesmo identificador.
- 180 testes.

## 0.17.0 · 30/12/2026 · Trocar a foto

[Detalhes e decisões](docs/historico/v0.17.0.md) e [capturas](docs/telas/v0.17.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **“Trocar foto” na edição de uma peça**, pela câmera ou pela galeria. Nome, histórico, favoritos e looks agendados continuam.
- Também vale para uma peça nova, antes de salvar.
- 180 testes.

## 0.16.6 · 30/12/2026 · Foto na peça certa

[Detalhes e decisões](docs/historico/v0.16.6.md) e [capturas](docs/telas/v0.16.6). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Refazer a foto de uma peça funciona mesmo se o Android fechar o app durante a câmera.** A foto volta para a mesma peça ou, se o aparelho a perdeu, o app reabre a peça e pede outra.
- O que já tinha sido mudado no formulário também volta.
- 179 testes.

## 0.16.5 · 30/12/2026 · Desfazer

[Detalhes e decisões](docs/historico/v0.16.5.md) e [capturas](docs/telas/v0.16.5). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **“Desfazer” no aviso** depois de limpar recusas, remover um favorito, um uso ou um look agendado, e depois de “Não curti”.
- O aviso com “Desfazer” fica o dobro do tempo na tela.
- 175 testes.

## 0.16.4 · 30/12/2026 · Aviso antes de sair

[Detalhes e decisões](docs/historico/v0.16.4.md) e [capturas](docs/telas/v0.16.4). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Montar look e Perfil perguntam antes de descartar mudanças**, como já acontecia no cadastro de peça.
- Sem mudança, ou voltando ao valor anterior, a pergunta não aparece.
- Tocar na aba em que você já está não apaga mais o que foi preenchido.
- 174 testes.

## 0.16.3 · 30/12/2026 · Busca flexível

[Detalhes e decisões](docs/historico/v0.16.3.md) e [capturas](docs/telas/v0.16.3). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **A busca do Guarda-roupa aceita plural, feminino e qualquer ordem.** “Camisas pretas” acha a “Camisa” de cor “Preto”.
- Também procura por categoria e estilo, como “calçados” ou “camisa clássica”.
- Uma busca sem resultado diz isso, em vez de parecer um armário vazio.
- 172 testes.

## 0.16.2 · 30/12/2026 · Recusas com prazo

[Detalhes e decisões](docs/historico/v0.16.2.md) e [capturas](docs/telas/v0.16.2). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **“Muito quente” e “Pouco quente” valem por 30 dias.** Antes, recusas do verão continuavam a esconder a jaqueta no inverno.
- “Não combinam” e “Não gosto de uma peça” seguem valendo, porque não dependem da estação.
- 168 testes.

## 0.16.1 · 30/12/2026 · Telas em arquivos próprios

[Detalhes e decisões](docs/historico/v0.16.1.md) e [capturas](docs/telas/v0.16.1). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Organização interna.** Início, Guarda-roupa, Montar look, Planejamento, Perfil e cadastro de peças saíram de `src/app/index.tsx` para `src/screens`. Nada muda para quem usa.

## 0.16.0 · 30/12/2026 · Conferir peças de uma vez

[Detalhes e decisões](docs/historico/v0.16.0.md) e [capturas](docs/telas/v0.16.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Conferir peças de uma vez.** O Guarda-roupa avisa quando o nome de uma peça sugere outro aquecimento ou outra formalidade, e ajusta várias com um toque.
- Nada muda sem a pessoa confirmar. O que for desmarcado fica como está e não volta a aparecer.
- 166 testes.

## 0.15.1 · 30/12/2026 · Looks incompletos

[Detalhes e decisões](docs/historico/v0.15.1.md) e [capturas](docs/telas/v0.15.1). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Corrigido um erro que fechava o app.** Excluir uma peça da mala e depois enviar a mala à agenda podia deixar um look com uma peça só, e o Início não abria naquele dia.
- Um dia da mala que perdeu peça aparece como incompleto e fica fora da agenda, com aviso.
- Favorito ou look agendado que deixou de ter base ou calçado, por mudança de categoria, aparece como incompleto.
- 161 testes.

## 0.15.0 · 29/12/2026 · Lembretes

[Detalhes e decisões](docs/historico/v0.15.0.md) e [capturas](docs/telas/v0.15.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Lembrete do look do dia**, todo dia no horário escolhido.
- **Lembrete de backup**, um mês depois do último, ou uma semana depois da primeira peça se ainda não houver nenhum.
- Os dois são opcionais, começam desligados e ficam no Perfil. Funcionam sem internet e sem conta.
- 151 testes.

## 0.14.0 · 29/12/2026 · Armário grande

[Detalhes e decisões](docs/historico/v0.14.0.md) e [capturas](docs/telas/v0.14.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **O Guarda-roupa rola bem com muitas peças.** Só os cartões perto da tela são montados.
- 147 testes.

## 0.13.0 · 29/12/2026 · Estatísticas do armário

[Detalhes e decisões](docs/historico/v0.13.0.md) e [capturas](docs/telas/v0.13.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Estatísticas, no Perfil.** Parte do armário em uso, peças mais usadas e peças paradas, em 30 dias, 90 dias ou em todo o histórico.
- **Preço opcional em cada peça**, para ver quanto cada uso custou e quanto está parado sem uso.
- Tocar em uma peça parada abre o cadastro dela.
- O botão Voltar do Android passa a abrir a tela anterior no topo.
- 147 testes.

## 0.12.0 · 29/12/2026 · Motivo da recusa

[Detalhes e decisões](docs/historico/v0.12.0.md) e [capturas](docs/telas/v0.12.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Depois de “Não curti”, o app pergunta o motivo**, com resposta opcional: muito quente, pouco quente, não combinam ou não gosto de uma peça.
- “Quente” e “pouco quente” ajustam em 2° o clima considerado a cada resposta, até 6°, e o texto da sugestão avisa.
- “Não combinam” afasta aquela parte de cima daquela parte de baixo. “Não gosto” deixa a peça escolhida para o fim.
- “Limpar recusas” desfaz tudo.
- 143 testes.

## 0.11.0 · 29/12/2026 · Previsão na agenda

[Detalhes e decisões](docs/historico/v0.11.0.md) e [capturas](docs/telas/v0.11.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Ao agendar um look, o app confere a previsão daquele dia** e avisa se falta camada, se há peça quente demais ou se nada resiste à chuva.
- **“Conferir a previsão dos looks”**, em Planejamento, atualiza todos os agendados nos próximos 16 dias. Cada look mostra temperatura, chuva, data da consulta e avisos.
- Looks da mala de viagem usam o destino da viagem.
- No dia, o look planejado também é comparado com o clima do Início.
- 138 testes.

## 0.10.0 · 29/12/2026 · Menos repetição

[Detalhes e decisões](docs/historico/v0.10.0.md) e [capturas](docs/telas/v0.10.0). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Peça usada há menos de quatro dias dá a vez às outras.** Pesa mais nas partes de cima e peças únicas, menos nas de baixo e quase nada em calçado, camada e acessório.
- **Peça agendada para os próximos três dias fica reservada** e deixa de encabeçar as sugestões.
- Quando não há alternativa, o look aparece e diz: “último uso ontem” ou “está no look de 31/12”.
- 133 testes.

## 0.9.15 · 29/12/2026 · Histórico preservado

[Detalhes e decisões](docs/historico/v0.9.15.md) e [capturas](docs/telas/v0.9.15). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Excluir uma peça não apaga mais os usos dela.** O calendário mantém o dia, com “1 peça excluída” no lugar da peça.
- Favoritos, looks agendados e recusas com a peça ainda saem, porque o look não pode mais ser montado. A tela avisa antes de confirmar.
- O backup leva esses registros. Arquivos antigos continuam abrindo.
- 129 testes.

## 0.9.14 · 29/12/2026 · A cidade certa

[Detalhes e decisões](docs/historico/v0.9.14.md) e [capturas](docs/telas/v0.9.14). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **O app pergunta quando há mais de uma cidade com o nome.** Santa Maria, por exemplo, existe no Rio Grande do Sul, no Distrito Federal e no Rio Grande do Norte.
- A escolha fica guardada com o estado e vale também ao atualizar a previsão pelo Início.
- Dá para digitar “Cascavel, CE” ou “Santa Maria - RS”.
- Vale também para o destino da mala de viagem.
- 125 testes.

## 0.9.13 · 29/12/2026 · Camadas e acessórios variados

[Detalhes e decisões](docs/historico/v0.9.13.md) e [capturas](docs/telas/v0.9.13). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Camada e acessório variam entre as sugestões.** Antes, as cinco traziam a mesma jaqueta e o mesmo relógio.
- A troca só acontece por uma peça que aqueça tanto quanto a melhor e, com chuva, também proteja.
- Com poucas roupas, outra camada já rende uma nova sugestão.
- Recusar um look não descarta mais a mesma base com outra camada.
- 119 testes.

## 0.9.12 · 29/12/2026 · Cores reconhecidas

[Detalhes e decisões](docs/historico/v0.9.12.md) e [capturas](docs/telas/v0.9.12). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Cor neutra vale em qualquer grafia.** “Calça preta” e “Calça preto” recebem a mesma nota.
- Marinho, marrom, jeans, creme, off-white, cáqui, caramelo, grafite, prata e dourado passam a contar como neutras.
- Tons da mesma cor, como azul e azul claro, contam uma vez só.
- A cor preferida do perfil encontra a peça no feminino, no plural e em tons, como “azul claro”.
- 113 testes.

## 0.9.11 · 29/12/2026 · Concordância nas contagens

[Detalhes e decisões](docs/historico/v0.9.11.md) e [capturas](docs/telas/v0.9.11). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- Com uma só opção, o Início diz **“Única sugestão”** no lugar de “1 de 1 sugestões”.
- “1 peça cadastrada”, “1 usada” e “1 registro” concordam no Guarda-roupa, no Perfil e no backup.
- 109 testes.

## 0.9.10 · 29/12/2026 · Peça branca visível

[Detalhes e decisões](docs/historico/v0.9.10.md) e [capturas](docs/telas/v0.9.10). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- O fundo atrás das fotos passa de branco a um **verde acinzentado claro**. Peças brancas aparecem, e as escuras continuam nítidas.
- O tom foi ajustado também no modo escuro.

## 0.9.9 · 29/12/2026 · Fotos recortadas menores

[Detalhes e decisões](docs/historico/v0.9.9.md) e [capturas](docs/telas/v0.9.9). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- Fotos com o fundo removido passam a ser salvas em **WebP**, com a mesma transparência e muito menos espaço.
- O backup fica menor. Arquivos das versões anteriores continuam válidos.

## 0.9.8 · 29/12/2026 · Avisos de sucesso somem sozinhos

[Detalhes e decisões](docs/historico/v0.9.8.md) e [capturas](docs/telas/v0.9.8). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- Confirmações como “Peça salva” e “Look favoritado” **somem em cerca de 5 segundos**. Um toque ainda fecha antes.
- Erros e orientações, como “Informe nome e categoria”, continuam até a pessoa agir.

## 0.9.7 · 29/12/2026 · O motivo continua depois de favoritar

[Detalhes e decisões](docs/historico/v0.9.7.md) e [capturas](docs/telas/v0.9.7). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- Favoritar ou registrar o uso **mantém a explicação** e a posição do look entre as sugestões.
- Um look montado em Ajustar peças também ganha explicação, quando a combinação é possível para o clima.
- A cor não aparece duas vezes: “Camiseta preta”, e não “Camiseta preta Preto”.

## 0.9.6 · 29/12/2026 · Peça leve no dia quente

[Detalhes e decisões](docs/historico/v0.9.6.md) e [capturas](docs/telas/v0.9.6). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- Acima de 30°, o calor pesa cada vez mais contra roupa quente. A bermuda vai para o dia mais quente da viagem.
- Vale também para as sugestões do Início.
- Trabalho, casamento e outras ocasiões continuam sem bermuda, mesmo no calor.

## 0.9.5 · 29/12/2026 · Motivo da falha na previsão

[Detalhes e decisões](docs/historico/v0.9.5.md) e [capturas](docs/telas/v0.9.5). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- A previsão explica o que houve: **sem conexão**, **cidade não encontrada**, com o nome digitado, ou **serviço fora do ar**.
- Vale em Montar look, na atualização pelo Início e na mala de viagem.
- `npm run build:apk` não refaz o projeto nativo quando só o número da versão muda.

## 0.9.4 · 29/12/2026 · Idade da previsão

[Detalhes e decisões](docs/historico/v0.9.4.md) e [capturas](docs/telas/v0.9.4). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- Quando a saída para a qual o clima valia já passou, o Início avisa **“Este clima era para 29/12”**.
- **Atualizar previsão** refaz a consulta com um toque, com a mesma cidade, horário e ocasião. Sem cidade, abre os campos.
- “Salvo às” passa a mostrar também o dia, quando não for hoje.

## 0.9.3 · 29/12/2026 · Pontos de atenção do teste no Android

[Detalhes e decisões](docs/historico/v0.9.3.md) e [capturas](docs/telas/v0.9.3). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- Com roupas na lavanderia e sem look possível, o Início diz **Falta roupa limpa** e destaca **Liberar lavanderia** (P06).
- “Salvo às” e a data do backup seguem o relógio do aparelho. No Android 9, a hora aparecia adiantada (P07).
- Na virada do dia, o Planejamento passa para hoje (P08).
- Sair de uma peça com mudanças não salvas **pergunta antes de descartar** (P09).
- **Bermuda** deixa de ser sugerida como calça quando a peça é quase tão larga quanto alta (P10).
- As peças fixadas não aparecem junto de um look planejado que não depende delas (P11).
- O app não pede mais permissão para se sobrepor a outros apps (P12).
- O APK passa a usar uma **chave definitiva**, criada uma vez neste computador e guardada fora do projeto (P13).
- Com fonte grande em celular estreito, os nomes das abas e o cartão do clima cabem na tela (P14).
- No navegador, baixar o backup volta a contar como backup feito. Era uma falha da 0.9.1. O Android não foi afetado.
- 93 testes, sendo 4 destes pontos.

## 0.9.2 · 29/12/2026 · Teclado e tela de abertura

[Detalhes e decisões](docs/historico/v0.9.2.md) e [capturas](docs/telas/v0.9.2). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Teclado:** a tela encolhe e rola até o campo em edição, que não fica mais coberto. A barra de abas sai enquanto se digita (P04).
- Campos de número abrem o teclado numérico, que aceita temperatura negativa e vírgula.
- **Abertura:** a camiseta da marca sobre verde, no lugar do desenho padrão do Expo. O app aparece já no tema escolhido, sem clarão no modo escuro (P05).

## 0.9.1 · 29/12/2026 · Backup sem falsa confirmação e APK sem contornos

[Detalhes e decisões](docs/historico/v0.9.1.md) e [capturas](docs/telas/v0.9.1). Testada em APK no BlueStacks, Android 9. Falta aparelho físico.

- **Enviar para outro app** não conta mais como backup feito. O app pede para conferir se o arquivo chegou, e a data do último backup só muda em “Salvar em uma pasta”, que confere o arquivo gravado (P03).
- O projeto volta a gerar APK: o ponto de “Veste.” não vai mais para o nome interno do Gradle (P01).
- react-native-reanimated e react-native-worklets ficam nas versões que o Expo SDK 58 espera (P02).
- `npm run build:apk` gera o APK de teste neste computador, sem conta e sem enviar o código.
- 88 testes, sendo 3 da configuração Android.

## 0.9.0 · 28/12/2026 · Modo escuro, ícone próprio e calendário

[Detalhes e decisões](docs/historico/v0.9.0.md) e [capturas](docs/telas/v0.9.0). Sem teste em aparelho Android.

- **Aparência** no Perfil: automática, clara ou escura. A automática segue o aparelho. As fotos ficam sobre fundo claro nos dois temas, para roupa escura não sumir.
- **Ícone próprio**, com versão adaptável e de uma cor só para Android e favicon na web. O decote e o botão da camiseta formam o “V.” da marca.
- **Calendário mensal** no Planejamento, com dias planejados e usados. Toque em um dia para ver os looks ou agendar o atual. Os próximos looks aparecem em seguida.
- O campo de data digitada deu lugar ao calendário.
- 85 testes, sendo 6 do acabamento. O contraste de todos os textos é conferido nos dois temas.

## 0.8.0 · 28/12/2026 · Mala de viagem

[Detalhes e decisões](docs/historico/v0.8.0.md) e [capturas](docs/telas/v0.8.0). Sem teste em aparelho Android.

- **Planejamento › Montar mala de viagem** pede destino, ida, dias e ocasiões e devolve uma lista enxuta, com um look para cada dia.
- O clima vem da previsão de cada dia, para cidades do Brasil nos próximos 16 dias, ou é digitado.
- A lista por categoria pode ser marcada enquanto a mala é feita e continua salva.
- Se faltar roupa limpa para todos os dias, o app diz antes de quais dias lavar.
- **Colocar os looks na agenda** faz cada um aparecer no Início no dia certo.
- 79 testes, sendo 8 da mala. O backup passa a incluir a viagem.

## 0.7.0 · 28/12/2026 · Peças esquecidas

[Detalhes e decisões](docs/historico/v0.7.0.md) e [capturas](docs/telas/v0.7.0). Sem teste em aparelho Android.

- O Guarda-roupa mostra as **Esquecidas**: peças disponíveis sem uso há 30 dias ou mais, das mais antigas para as mais recentes.
- Toque em uma para montar um look com ela, ou peça uma sugestão e o app escolhe a que mais combina com o clima e a ocasião. Cada toque passa para a próxima.
- O Início também oferece usar uma peça esquecida quando houver alguma.
- Peças nunca usadas contam desde o cadastro.
- 71 testes, sendo 5 de peças esquecidas.

## 0.6.0 · 28/12/2026 · Estou com frio, estou com calor

[Detalhes e decisões](docs/historico/v0.6.0.md) e [capturas](docs/telas/v0.6.0). Sem teste em aparelho Android.

- **Estou com frio** e **Estou com calor** no Início refazem a sugestão na hora. Outro toque volta ao normal.
- Com frio, o look ganha uma camada até em dia quente, como em um lugar com ar-condicionado. Com calor, sai a camada, a não ser que esteja frio de verdade.
- O app avisa quando a sugestão já era a mais quente ou a mais leve para a ocasião.
- Vale só no dia. A preferência do Perfil não muda.
- 66 testes, sendo 5 de frio e calor.

## 0.5.0 · 28/12/2026 · Ajuste completo do look

[Detalhes e decisões](docs/historico/v0.5.0.md) e [capturas](docs/telas/v0.5.0). Sem teste em aparelho Android.

- **Ajustar peças** inclui e retira camada e acessório, mesmo quando a sugestão veio sem eles.
- Dá para **fixar várias peças**, uma por lugar no look. As sugestões seguintes respeitam todas.
- As peças fixadas aparecem no Início e em Montar look, com um toque para soltar.
- Peça única e parte de cima ou de baixo não ficam fixadas juntas. Vale a última escolha.
- A fixação única das versões anteriores é convertida na abertura, também em backups antigos.
- 61 testes, sendo 7 do ajuste.

## 0.4.0 · 28/12/2026 · Look planejado no Início

[Detalhes e decisões](docs/historico/v0.4.0.md) e [capturas](docs/telas/v0.4.0). Sem teste em aparelho Android.

- No dia marcado, o look planejado aparece primeiro no **Início**. “Ver outras sugestões” mostra as demais e dá para voltar a ele.
- Se alguma peça estiver para lavar, emprestada, indisponível ou em “Nunca sugerir”, um aviso diz qual e por quê, com sugestões logo abaixo.
- Quando só falta lavar, **Já lavei, liberar** resolve ali mesmo.
- Depois de “Usei hoje”, o look planejado dá lugar às sugestões.
- Não é mais possível agendar para uma data que já passou.
- 54 testes, sendo 6 de datas e agenda.

## 0.3.0 · 28/12/2026 · Lavanderia

[Detalhes e decisões](docs/historico/v0.3.0.md) e [capturas](docs/telas/v0.3.0). Sem teste em aparelho Android.

- Depois de **Usei hoje**, o app pergunta o que vai para lavar. Partes de cima e peças únicas já vêm marcadas.
- O Guarda-roupa mostra a **Lavanderia**, com as peças que estão fora das sugestões. Toque em uma para liberar só ela ou em **Liberar tudo**.
- Sem combinação possível, o Início oferece liberar a lavanderia ali mesmo.
- Uma peça fixada que vai para lavar deixa de estar fixada.
- 48 testes, sendo 4 da lavanderia.

## 0.2.0 · 28/12/2026 · Backup e restauração

[Detalhes e decisões](docs/historico/v0.2.0.md) e [capturas](docs/telas/v0.2.0). Sem teste em aparelho Android.

- **Perfil › Backup** gera um arquivo com peças, fotos, preferências e histórico. No Android, salva em uma pasta escolhida ou envia para outro app. No navegador, baixa.
- **Restaurar de um arquivo** mostra o conteúdo antes de substituir o armário. Em uma instalação nova, a tela de boas-vindas oferece “Já tenho um backup”.
- Uma restauração interrompida ou sem espaço mantém o armário atual inteiro e não deixa fotos soltas.
- Arquivos cortados, de outro app ou de uma versão mais nova são recusados com uma explicação.
- O perfil mostra a data do último backup.
- 44 testes, sendo 7 de backup. Dados anteriores continuam válidos, sem migração.

## 0.1.2 · 28/12/2026 · Sugestões mais certas

Cinco falhas do motor de looks e da previsão. Ainda sem teste em aparelho Android. [Detalhes e decisões](docs/historico/v0.1.2.md) e [capturas](docs/telas/v0.1.2).

- A previsão passa a guardar a máxima entre a saída e a volta. Um pico de calor no meio do dia prioriza peças leves, sem dispensar a camada quando a saída é fria. A máxima também pode ser digitada.
- “Nunca sugerir” compara palavras inteiras. “Lã” não bloqueia mais “blazer” nem “laranja”. Aceita acento, plural, cor no feminino e expressões como “gola alta”.
- Cada ocasião tem regras próprias de estilo e de peças. Elas orientam a ordem e não escondem a única opção do armário.
- O motivo avisa quais peças são mais casuais que o ideal, em vez de chamar de formal um look casual.
- O cadastro sugere aquecimento e formalidade pelo tipo de peça. Peças já salvas não são alteradas.
- 37 testes, sendo 11 das novas regras. Dados anteriores continuam válidos, sem migração.

## 0.1.1 · 28/12/2026 · Dados mais seguros e reconhecimento melhor

Correções a partir do primeiro teste no Chrome. Ainda sem teste em aparelho Android. [Detalhes e decisões](docs/historico/v0.1.1.md) e [capturas](docs/telas/v0.1.1).

- Uma foto ausente ou ilegível não impede mais a abertura do armário. A peça aparece como “Sem foto” e pode ser fotografada de novo sem perder os outros dados.
- As telas só confirmam uma ação depois da gravação. Em caso de falha, o app avisa, mantém o formulário e permite repetir.
- Uma falha ao gravar restaura a foto anterior ou remove a foto solta. Exclusões de fotos interrompidas terminam na próxima gravação ou abertura.
- Modelo local treinado de novo com peças espelhadas e inclinadas, pares de calçado e bermudas simuladas. Reconhece calçado com o bico para os dois lados e passa a sugerir “Bermuda”.
- Contorno próprio para fotos com pouco contraste, como roupa branca em fundo claro. Nesses casos a foto original é mantida, sem recorte automático.
- Em caso de dúvida, o app deixa nome e categoria em branco e pede a escolha, em vez de arriscar um palpite.
- 26 testes, sendo 13 de armazenamento com falhas simuladas. Os dados salvos pela 0.1.0 continuam válidos, sem migração.

## 0.1.0 · 27/12/2026 · MVP Android para Expo Go

- Perfil local e preferências de estilo, temperatura, cor e exclusões.
- Foto por câmera ou galeria, recorte por contraste, classificação local, revisão e cadastro sequencial.
- Armário em grade com busca, filtros, edição, favoritos, situação e exclusão.
- Consulta Open-Meteo por cidade, horário e mínima da janela. Alternativa manual.
- Até cinco combinações, ajuste de formalidade, fixação, substituição individual, rejeição, favoritos, uso e agendamento.
- Testes de domínio, [nove capturas web](docs/telas/v0.1.0) e [pendências de aparelho](docs/qa/android.md).

## 0.0.0 · Concepção

[Especificação, wireframes e telas](docs/historico/prototipo/Veste.md) e [protótipo HTML](docs/historico/prototipo/Veste.html). Essa etapa usava dados simulados.
