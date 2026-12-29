# Checklist de testes · Veste. 0.9.0

Cobre as correções da 0.1.1 e da 0.1.2 e os recursos da 0.2.0 à 0.9.0. São 74 itens: 67 para o emulador e 7 que dependem de um aparelho físico.

**Onde.** E: emulador BlueStacks. F: só em Android físico.

**Resultado.** ⬜ não executado, ✅ passou, ⚠️ passou com ressalva, ❌ falhou, 📱 aguarda aparelho físico.

**Rodada de 29/12/2026.** APK 0.9.0 (versionCode 11) no BlueStacks, Android 9: 55 passaram, 9 passaram com ressalva, 3 falharam e 7 aguardam aparelho físico. Ver [achados](achados-0.9.0.md).

**Reteste até a 0.9.3.** Os itens com ressalva ou falha ligados a P01 a P14 foram corrigidos e retestados. A tabela mantém o resultado da rodada original.

Use um perfil de teste, com imagens sem pessoas nem dados pessoais. Observações com número, como P01, estão no relatório de achados.

## A · Instalação e abertura (APK)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| A1 | Instalar o APK e abrir | Abre em Boas-vindas, sem Expo Go e sem servidor no computador | E | ⚠️ | Abre em 0,3 s. O build exigiu contornos: P01, P02 |
| A2 | Ver nome e ícone na lista de apps | “Veste.” com a camiseta creme sobre verde, sem corte | E | ✅ | |
| A3 | Criar perfil com nome, estilo e temperatura | Entra no app e o Perfil mostra a versão 0.9.0 | E | ✅ | |
| A4 | Fechar à força e reabrir | Perfil e preferências continuam | E | ✅ | |

## B · Cadastro e fotos (0.1.1)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| B1 | Adicionar foto pela galeria | A foto aparece em Revisar peça, com nome, categoria e cor sugeridos ou pedido de escolha | E | ✅ | |
| B2 | Cancelar a galeria | Volta sem erro e sem peça vazia | E | ✅ | |
| B3 | Negar e depois permitir a câmera | Mensagem clara ao negar. A galeria continua disponível | E | ✅ | Sem fotografar. A câmera do emulador é a webcam |
| B4 | Fotografar com a câmera | Foto na orientação certa, pronta para revisar | F | 📱 | |
| B5 | Importar bermuda, calçado com bico para os dois lados e peça clara em fundo claro | Categoria certa ou pedido de escolha. Nunca “Bolsa” com certeza | E | ⚠️ | Categorias certas nas 9 imagens ou pedido de escolha. Bermuda com nome “Calça”: P10 |
| B6 | Restaurar fundo original e salvar | A peça fica com a foto original | E | ✅ | |
| B7 | Cadastrar pelo menos 2 partes de cima, 1 de baixo, 1 camada e 2 calçados | Todas aparecem no Guarda-roupa com foto | E | ✅ | |
| B8 | Fechar à força e reabrir com peças salvas | Todas as fotos continuam | E | ✅ | |
| B9 | Editar e excluir uma peça | A edição persiste. A excluída some também dos looks | E | ✅ | |
| B10 | Buscar e filtrar por categoria | A lista mostra só o que corresponde | E | ✅ | |
| B11 | Salvar com pouco espaço livre | Aviso, formulário mantido e nova tentativa possível | F | 📱 | |

## C · Sugestões e clima (0.1.2)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| C1 | Consultar a previsão de uma cidade brasileira | Temperatura, mínima, máxima e chuva preenchidas | E | ⚠️ | Valores certos. Hora exibida adiantada: P07 |
| C2 | Consultar uma cidade que não existe | Mensagem clara e valores anteriores mantidos | E | ✅ | |
| C3 | Consultar sem internet | Aviso e campos manuais funcionando | E | ✅ | Rede cortada por proxy inválido. Mensagem igual à de cidade errada: S02 |
| C4 | Digitar saída 16, mínima 16 e máxima 33 | Cita o pico e prioriza peças leves | E | ✅ | |
| C5 | Digitar máxima menor que a mínima | Valor recusado com explicação | E | ✅ | |
| C6 | Comparar Academia, Barzinho e Casamento | A ordem ou o texto muda. Casamento avisa sobre peças casuais | E | ✅ | |
| C7 | Colocar “lã” em Nunca sugerir, com um blazer no armário | O blazer continua sendo sugerido | E | ✅ | Digitado “la”, sem acento |
| C8 | Colocar uma cor em Nunca sugerir | Peças dessa cor saem das sugestões | E | ✅ | |
| C9 | Favoritar um look e abrir Favoritos | O look aparece e “Abrir look” funciona | E | ✅ | |

## D · Backup e restauração (0.2.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| D1 | Perfil › Salvar em uma pasta | Abre o seletor, grava o arquivo e atualiza a data do backup | E | ✅ | |
| D2 | Desistir do seletor | Volta sem erro e sem mudar a data do backup | E | ✅ | |
| D3 | Enviar para outro app | Abre o compartilhamento do Android com o arquivo | E | ❌ | O envio abre, mas desistir conta como backup feito: P03 |
| D4 | Apagar o perfil e usar “Já tenho um backup” | Mostra o resumo antes. Peças, fotos, favoritos e histórico voltam | E | ✅ | 7 peças, fotos, favorito e uso conferidos |
| D5 | Restaurar um arquivo que não é do Veste. | Recusado com explicação e armário intacto | E | ✅ | Arquivo de outro app e arquivo cortado |
| D6 | Abrir “Substituir” e escolher Manter como está | Nada muda | E | ✅ | |
| D7 | Salvar e reabrir pelo Google Drive | O arquivo volta inteiro | F | 📱 | |

## E · Lavanderia (0.3.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| E1 | Tocar em Usei hoje | Pergunta o que vai para lavar, com a parte de cima já marcada | E | ✅ | |
| E2 | Mandar peças para lavar | Saem das sugestões e entram na Lavanderia | E | ✅ | |
| E3 | Tocar em uma peça da Lavanderia | Só ela é liberada | E | ✅ | |
| E4 | Liberar tudo | A Lavanderia some e as peças voltam às sugestões | E | ✅ | |
| E5 | Deixar o armário sem combinação | O Início explica e oferece liberar a lavanderia | E | ⚠️ | Oferece liberar, mas pede para cadastrar peças: P06 |

## F · Look planejado (0.4.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| F1 | Agendar o look para hoje | O Início mostra “Planejado para hoje” primeiro | E | ✅ | |
| F2 | Ver outras sugestões e voltar ao planejado | Os dois caminhos funcionam | E | ✅ | |
| F3 | Mandar para lavar uma peça do look planejado | Aviso diz qual peça falta e oferece “Já lavei, liberar” | E | ✅ | |
| F4 | Agendar para amanhã e virar a data do aparelho | O look planejado aparece no Início no novo dia | E | ⚠️ | Início certo. O Planejamento fica no dia anterior: P08 |
| F5 | Deixar em segundo plano durante uma noite real | O Início atualiza ao voltar ao app | F | 📱 | |

## G · Ajuste completo (0.5.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| G1 | Retirar e incluir a camada | O look muda na hora | E | ✅ | |
| G2 | Fixar duas peças e pedir outra sugestão | As duas permanecem | E | ✅ | |
| G3 | Fechar à força e reabrir | As peças continuam fixadas | E | ⚠️ | Continuam fixadas. O look planejado as ignora: P11 |
| G4 | Soltar uma peça pelo Início | Ela deixa de estar fixada | E | ✅ | |

## H · Frio e calor (0.6.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| H1 | Tocar em Estou com frio | Entra uma camada, ou aviso de que já é o mais quente | E | ✅ | |
| H2 | Tocar em Estou com calor | Sai a camada, ou aviso de que já é o mais leve | E | ✅ | |
| H3 | Tocar de novo no mesmo botão | Volta à sugestão normal | E | ✅ | |
| H4 | Virar a data do aparelho | O ajuste não vale no dia seguinte | E | ✅ | |

## I · Peças esquecidas (0.7.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| I1 | Avançar a data do aparelho 31 dias ou mais | Peças sem uso aparecem em Esquecidas, com o número de dias | E | ✅ | |
| I2 | Tocar em uma peça esquecida | Monta um look com ela | E | ✅ | |
| I3 | Sugerir look com uma delas, repetindo o toque | Cada toque passa para a próxima | E | ✅ | |
| I4 | Registrar o uso | A peça sai da lista | E | ✅ | |

## J · Mala de viagem (0.8.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| J1 | Montar com a previsão real | Lista por categoria e um look por dia | E | ⚠️ | Funciona. Calça em dia de 41°: S03 |
| J2 | Montar com clima digitado | Funciona sem consultar a previsão | E | ✅ | |
| J3 | Data passada, zero dia e mais de 14 dias | Recusados com explicação | E | ✅ | |
| J4 | Marcar peças, fechar à força e reabrir | As marcações continuam | E | ✅ | |
| J5 | Colocar os looks na agenda duas vezes | Um look por dia, sem repetição | E | ✅ | |
| J6 | Refazer e apagar a mala | Apagar pede confirmação | E | ✅ | |

## K · Calendário (0.9.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| K1 | Navegar entre meses e Voltar a hoje | Mês e dias certos. Hoje destacado | E | ✅ | |
| K2 | Escolher um dia futuro e agendar | Círculo vazio no dia e look em Próximos looks | E | ✅ | |
| K3 | Escolher um dia passado | Não oferece agendar | E | ✅ | |
| K4 | Conferir um dia com uso | Círculo cheio e registro do dia | E | ✅ | |

## L · Modo escuro (0.9.0)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| L1 | Escolher Escuro e percorrer as cinco abas | Todo texto legível e fotos sobre fundo claro | E | ✅ | |
| L2 | Fechar à força e reabrir | Continua escuro, sem clarão ao abrir | E | ❌ | Continua escuro, mas abre claro e com o desenho padrão do Expo: P05 |
| L3 | Automático, alternando o tema do Android | O app acompanha | E | ✅ | |
| L4 | Leitura no sol e em tela OLED | Texto confortável | F | 📱 | |

## M · Android (Geral)

| Item | Teste | Esperado | Onde | Resultado | Observação |
| --- | --- | --- | --- | --- | --- |
| M1 | Botão voltar em cada tela | Volta à tela anterior e não fecha o app por engano | E | ⚠️ | Navegação certa. Edição descartada sem aviso: P09 |
| M2 | Teclado aberto em Perfil, Revisar peça e Mala | O campo em edição continua visível | E | ❌ | Campo coberto e teclado de letras em campo numérico: P04 |
| M3 | Fonte do sistema no máximo | Textos inteiros e botões alcançáveis | E | ⚠️ | Passou em tela larga. Em 360 dp, abas e clima quebram: P14 |
| M4 | Tela em pé, em proporção de celular | Nada cortado nem escondido pela barra do sistema | E | ✅ | Repetido em 360 × 780 dp na 0.9.2. A rodada original usou 553 × 1200 dp |
| M5 | Erros do app no registro do Android | Nenhum fechamento inesperado ou erro de JavaScript | E | ✅ | Nenhum fechamento ou erro de JavaScript |
| M6 | TalkBack em um cadastro completo | Botões e imagens com nome falado | F | 📱 | |
| M7 | Tempo de abertura e de análise da foto em aparelho de entrada | Sem travar por mais de alguns segundos | F | 📱 | |
