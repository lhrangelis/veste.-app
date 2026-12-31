# QA • Veste. 0.24.1

## Executado no computador

### Versão 0.1.0, 27/12/2026

- Node 24.13.1. Oito testes de domínio em `npm test`, TypeScript, ESLint, verificação de versões Expo e 20 verificações do Expo Doctor aprovadas.
- Exportação Android Hermes e web concluídas. O manifesto Android e o bundle de desenvolvimento foram atendidos pelo Metro. Nenhum APK foi compilado.
- Consulta real de Curitiba pelo adaptador Open-Meteo, das 20h à 1h. Teste automatizado usa dados fixos para verificar a virada do dia.
- Chrome em 390 × 844. Perfil, importação de seis imagens, correção, cadastro sequencial, grade, seleção de ocasião, favorito, ajustes, registro de uso, agenda e reabertura do favorito após recarga. A página web não define favicon. Os registros visuais são [prévias web](../telas/v0.1.0).
- Rede densa treinada com 60 mil exemplos. No teste padronizado de 10 mil imagens Fashion-MNIST, 87,75% em dez rótulos e 93,75% nos seis grupos da interface. Em seis imagens sintéticas do protótipo, o primeiro teste acertou quatro grupos. Após ajuste de contraste, cinco dos seis grupos na mesma amostra. A calça dobrada foi classificada como camisa. Não extrapolar essas métricas para fotos reais.

Para refazer as imagens com Chrome instalado e Python com Playwright, rode `npx expo export --platform web --output-dir .cache/web` e `python scripts/capturas.py`. O script usa o protótipo histórico, inicia servidor local temporário e grava em docs/telas, na pasta da versão de package.json. Atualize a versão antes, para não sobrescrever as capturas anteriores.

### 0.1.1 · Correções de armazenamento, 28/12/2026

- 21 testes em `npm test`, sendo 13 de armazenamento. Antes da correção, 7 dos 12 testes iniciais falhavam. TypeScript, ESLint e exportações web e Android concluídos.
- Chrome em 390 × 844 com falhas injetadas no localStorage: perfil, cadastro, favorito e exclusão com gravação recusada e repetida; foto apagada, abertura, reparo pela galeria e recarga; exclusão interrompida e concluída ao reabrir. SQLite nativo e falta real de espaço não foram testados.

### 0.1.1 · Modelo de reconhecimento, 28/12/2026

Origem: no Chrome, uma bermuda branca e um par de tênis com o bico para a direita foram sugeridos como “Bolsa”. O treino anterior só tinha calçados com o bico para a esquerda e nenhuma bermuda.

Acerto nos seis grupos da interface, em 10 mil imagens de teste do Fashion-MNIST com a mesma normalização de silhueta do app. Por usar essa normalização, o valor de 0.1.0 difere dos 93,75% acima.

| Conjunto | 0.1.0 | Novo |
| --- | --- | --- |
| Padrão | 92,69% | 93,67% |
| Espelhadas | 71,92% | 93,27% |
| Giradas em até 25° | 57,30% | 91,27% |
| Calçado com bico à direita | 32,00% | 99,83% |
| Pares de calçado simulados | 20,57% | 99,33% |
| Bermudas simuladas | 9,60% | 92,00% |

- Bermudas e pares do teste foram simulados com o mesmo método do treino. Os números não medem fotos reais.
- Com este modelo e o contorno antigo, a bermuda branca do relato ainda saía errada. Ver a seção seguinte. Nas seis imagens do protótipo, cinco corretas, como antes. A calça dobrada continua errada.
- `npm test` com 23 testes, tipagem, lint e exportações web e Android concluídos.

### 0.1.1 · Contorno e dúvida, 28/12/2026

Duas mil cenas simuladas com silhuetas do conjunto de teste, luz inclinada, sombra, dobras, ruído e JPEG. O modelo é o mesmo nas duas colunas.

| Cenas | Resultado | Contorno antigo | Novo |
| --- | --- | --- | --- |
| Pouco contraste | Certas / erradas / pede a categoria | 52,3% / 41,9% / 5,8% | 77,2% / 7,6% / 15,2% |
| Bom contraste | Certas / erradas / pede a categoria | 89,7% / 9,9% / 0,4% | 83,5% / 5,4% / 11,1% |

- Chrome, no app exportado: camiseta, bermuda branca e tênis do relato corretos. A calça dobrada do protótipo pede a categoria. Uma foto vazia informa que não separou a peça.
- A bermuda branca foi usada no ajuste. Acertou em 24 variações de corte, brilho e redução, mas não mede outras roupas brancas.
- De 200 fundos vazios simulados, 197 não geraram contorno e 2 geraram uma sugestão indevida.
- A análise no computador passou de 1,8 para 14,7 ms por foto, em média. O tempo no aparelho não foi medido.
- `npm test` com 26 testes, tipagem, lint e exportações web e Android concluídos.

### 0.1.2 · Sugestões, 28/12/2026

- 37 testes em `npm test`, sendo 11 das novas regras. Tipagem, lint, versões Expo, Expo Doctor 20/20 e exportações web e Android concluídos.
- Chrome em 390 × 844 com previsão simulada de 16° na saída e pico de 33°: valores iniciais de sete peças, máxima consultada e digitada, máxima inválida recusada, quatro ocasiões, aviso de formalidade, “Lã” sem bloquear blazer e contexto antigo sem máxima.
- Ocasiões em armário simulado com os 11 nomes do reconhecimento: de 14 ocasiões, 13 listas distintas a 27 °C e a 20 °C. Mede variedade, não qualidade da escolha.

### 0.2.0 · Backup e restauração, 28/12/2026

- 44 testes em `npm test`, sendo 7 de backup. Restauração interrompida em cada operação de leitura, gravação e remoção, e só nas gravações.
- Chrome em 390 × 844: download, exclusão do perfil, restauração pela tela de boas-vindas e comparação dos dados e das fotos. `scripts/capturas.py` repete a conferência.

### 0.3.0 · Lavanderia, 28/12/2026

- 48 testes em `npm test`, sendo 4 da lavanderia.
- Chrome em 390 × 844: dois usos seguidos com envio para lavar, armário sem combinações e liberação em lote. A situação de cada peça foi conferida nos dados salvos.

### 0.4.0 · Look planejado no Início, 28/12/2026

- 54 testes em `npm test`, sendo 6 de datas e agenda, com virada de ano e ordem de dois looks no mesmo dia.
- Chrome em 390 × 844: data passada recusada, look do dia, ida e volta às sugestões, peça para lavar, liberação e uso. A chegada do dia foi simulada mudando a data nos dados salvos.

### 0.5.0 · Ajuste completo do look, 28/12/2026

- 61 testes em `npm test`, sendo 7 do ajuste, com conversão de dados e backups anteriores.
- Chrome em 390 × 844: retirar e incluir camada, fixar duas peças e soltar pelo Início, com conferência dos dados salvos.

### 0.6.0 · Estou com frio, estou com calor, 28/12/2026

- 66 testes em `npm test`, sendo 5 de frio e calor.
- Chrome em 390 × 844 a 22 °C: frio inclui a jaqueta, calor retira, segundo toque volta ao normal.

### 0.7.0 · Peças esquecidas, 28/12/2026

- 71 testes em `npm test`, sendo 5 de peças esquecidas.
- Chrome em 390 × 844: usos antigos simulados nos dados salvos, lista, look com a peça e saída da lista após o uso.

### 0.8.0 · Mala de viagem, 28/12/2026

- 79 testes em `npm test`, sendo 8 da mala, com frio, calor, ocasiões misturadas, pouca roupa, previsão por dia, backup e restauração.
- Consulta real ao Open-Meteo para uma cidade brasileira.
- Chrome em 390 × 844: três dias com clima digitado, aviso de lavagem, lista marcada, agenda sem repetição e reabertura.

### 0.9.0 · Modo escuro, ícone próprio e calendário, 28/12/2026

- 85 testes em `npm test`, sendo 6 do acabamento. Expo Doctor 20/20 e dependências compatíveis.
- Chrome em 390 × 844: calendário com uso, agenda e viagem, tema escuro salvo e modo automático seguindo o sistema.
- Chrome em 320 × 640: dados no formato da 0.1.2, com peça fixada, abertos nas cinco abas sem erro nem rolagem lateral.

### 0.9.1 · Backup sem falsa confirmação e APK sem contornos, 29/12/2026

- 88 testes em `npm test`. APK gerado por `npm run build:apk`, sem alteração manual.
- BlueStacks, Android 9: envio com desistência não muda a data do backup. Salvar em pasta muda e grava o arquivo inteiro.

### 0.9.2 · Teclado e tela de abertura, 29/12/2026

- 89 testes em `npm test`, tipagem, lint e Expo Doctor.
- BlueStacks, Android 9: campos no fim de Montar look, Mala, Revisar peça e Perfil visíveis com o teclado aberto. Abertura gravada em vídeo com tema escuro salvo e aparelho claro.

### 0.9.3 · Pontos de atenção do teste no Android, 29/12/2026

- 93 testes em `npm test`, tipagem, lint e Expo Doctor. Percurso completo no Chrome com `scripts/capturas.py`.
- BlueStacks, Android 9, em 360 × 780 dp, com o APK assinado: P06 a P14 retestados. Ver [achados](achados-0.9.0.md).

### 0.9.4 · Idade da previsão, 29/12/2026

- 5 testes de validade em `npm test`, com noite que vira o dia, véspera e saída de 24 horas.
- BlueStacks, Android 9, em 360 × 780 dp: aviso dois dias depois, atualização real pelo Open-Meteo e reabertura.

### 0.9.5 · Motivo da falha na previsão, 29/12/2026

- 3 testes de mensagens em `npm test`, com rede, serviço e respostas simulados.
- BlueStacks, Android 9: cidade inexistente, campo vazio, rede cortada em Montar look e na mala, e volta da rede.

### 0.9.6 · Peça leve no dia quente, 29/12/2026

- 2 testes novos da mala em `npm test`. O do dia mais quente falha sem a correção.
- BlueStacks, Android 9: mala de três dias a 41° e Início em Viagem, Trabalho e temperatura amena.

### 0.9.7 · O motivo continua depois de favoritar, 29/12/2026

- 2 testes em `npm test`: cor no nome e motivo mantido em cada sugestão favoritada.
- BlueStacks, Android 9: favoritar a segunda sugestão, seguir para outra e conferir Ajustar peças.

### 0.9.8 · Avisos de sucesso somem sozinhos, 29/12/2026

- BlueStacks, Android 9: confirmação some, erro permanece, toque fecha e avisos seguidos não se atropelam.

### 0.9.9 · Fotos recortadas menores, 29/12/2026

- 1 teste em `npm test`: WebP aceito, formato 1 ainda lido e outros tipos recusados.
- BlueStacks, Android 9: duas fotos importadas, medidas no backup e restauradas em instalação limpa. Jaqueta de 561 para 34 KB e camiseta de 172 para 9 KB, em base64.

### 0.9.10 · Peça branca visível, 29/12/2026

- 1 teste de contraste em `npm test`.
- BlueStacks, Android 9: bermuda branca importada, vista na revisão, no Guarda-roupa e no Início, nos dois temas.

### 0.9.11 · Concordância nas contagens, 29/12/2026

- 2 testes em `npm test`. Percurso completo no Chrome com `scripts/capturas.py`.
- BlueStacks, Android 9: única sugestão, perfil com uma peça e com sete.

### 0.9.12 · Cores reconhecidas, 29/12/2026

- 4 testes em `npm test`, com grafias no feminino, no plural, compostas e tons.
- BlueStacks, Android 9: calça “Preta” favorita volta a ser a primeira sugestão, e a cor preferida “cinzas” encontra a peça “Cinza”.

### 0.9.13 · Camadas e acessórios variados, 29/12/2026

- 6 testes em `npm test`: variedade, frio, chuva, ocasião formal, fixação, recusa e favorito.
- BlueStacks, Android 9: quatro sugestões com duas jaquetas e dois acessórios. A capa mais fina não aparece a 9°. Favoritar mantém o lugar e o motivo.

### 0.9.14 · A cidade certa, 29/12/2026

- 6 testes em `npm test`: grafias, homônimas, povoados, municípios do mesmo estado e consulta simulada.
- Serviço real com 15 cidades: as homônimas pedem a escolha, e capitais como Curitiba, São Paulo e Manaus não.
- BlueStacks, Android 9, com o serviço real: escolha em Montar look e na mala, nome com sigla e cidade única.

### 0.9.15 · Histórico preservado, 29/12/2026

- 4 testes em `npm test`: exclusão, contagens, backup e restauração com identificadores repetidos.
- BlueStacks, Android 9: exclusão com uso, favorito e plano, reabertura do app e restauração de um backup do formato 1.

### 0.10.0 · Menos repetição, 29/12/2026

- 4 testes em `npm test`: uso recente, reserva, explicação e datas inválidas.
- BlueStacks, Android 9: favorita usada ontem ou agendada cede a vez, e volta uma semana depois, com a data do aparelho alterada.

### 0.11.0 · Previsão na agenda, 29/12/2026

- 5 testes em `npm test`: avisos, sensação térmica, alcance, destino da viagem, dia sem previsão e backup.
- BlueStacks, Android 9, com o serviço real: suéter agendado em Natal gera aviso, a previsão persiste e, sem rede, o agendamento continua funcionando.

### 0.12.0 · Motivo da recusa, 29/12/2026

- 5 testes em `npm test`: cada motivo, limites do ajuste, backup e restauração.
- BlueStacks, Android 9: peça recusada perde a vez, “pouco quente” traz a jaqueta, a resposta persiste e “Limpar recusas” desfaz.

### 0.13.0 · Estatísticas do armário, 29/12/2026

- 4 testes em `npm test`: períodos, custo, leitura do preço e validação do backup.
- BlueStacks, Android 9: percentuais, ordem, custo por uso, preço inválido, preço salvo e reabertura.

### 0.14.0 · Armário grande, 29/12/2026

- Medição com 10, 50, 100 e 200 peças, antes e depois. Com 200, o quadro mediano na rolagem caiu de 300 para 5 ms e a memória, de 342 para 161 MB.
- BlueStacks, Android 9, com 200 peças: busca, foco do campo, filtro, abertura de uma peça, lista vazia e fim da lista.

### 0.15.0 · Lembretes, 29/12/2026

- 3 testes em `npm test`: horários, data do lembrete de backup e restauração.
- APK final assinado, três arquiteturas, 74 MB. Atualização sobre a 0.9.11 manteve peças, usos e calendário. As 21 verificações da regressão P06 a P14 passaram, e o percurso completo no Chrome também.
- BlueStacks, Android 9: ligar, reabrir sem duplicar, receber o aviso com o app fechado, abrir pelo aviso e desligar. A data do aparelho foi adiantada para o teste.

### 0.15.1 · Looks incompletos, 30/12/2026

- 10 testes de integração em `npm test`, com gravação e reabertura a cada passo.
- BlueStacks, Android 9: o erro foi reproduzido no APK 0.15.0 e não ocorre na 0.15.1. Também conferidos a agenda já defeituosa, a mala incompleta e o favorito com categoria trocada.

### 0.16.0 · Conferir peças de uma vez, 30/12/2026

- 5 testes em `npm test`: o que aparece, o que é respeitado, ajuste parcial, efeito na sugestão e backup.
- BlueStacks, Android 9: aviso no Guarda-roupa, desmarcar, ajustar, segunda leva com mais de 20 peças, reabrir sem repetir a pergunta e botão voltar.
- APK final assinado, três arquiteturas, 74 MB. As 21 verificações da regressão P06 a P14 passaram, e a atualização sobre a 0.15.0 manteve peças, usos e calendário.

### 0.16.1 · Telas em arquivos próprios, 30/12/2026

- Chrome: 69 estados comparados antes e depois, com imagem, estrutura e dados gravados idênticos.
- BlueStacks, Android 9, com o APK final de três arquiteturas: todas as telas abertas sem erro e regressão P06 a P14.

### 0.16.2 · Recusas com prazo, 30/12/2026

- 2 testes novos em `npm test`: prazo no limite, relógio atrasado, gosto preservado e mala de viagem.
- BlueStacks, Android 9: três recusas antigas não tiram mais a jaqueta. Três recusas recentes ainda ajustam, com o aviso no texto.

### 0.16.3 · Busca flexível, 30/12/2026

- 4 testes novos em `npm test`: ordem, plural e gênero, digitação em andamento, categoria e estilo, situação.
- BlueStacks, Android 9: “camisa preta”, “calcados”, busca sem resultado e volta à lista completa.

### 0.16.4 · Aviso antes de sair, 30/12/2026

- 2 testes novos em `npm test`: o que conta e o que não conta como mudança.
- BlueStacks, Android 9: trocar a ocasião e sair pela aba e pelo Voltar, continuar, descartar, aplicar sem pergunta e mudar o nome no Perfil.

### 0.16.5 · Desfazer, 30/12/2026

- 1 teste novo em `npm test`: o tempo do aviso com e sem “Desfazer”.
- BlueStacks, Android 9: desfazer a limpeza de recusas, um uso removido, um favorito e um “Não curti”, com os dados conferidos depois de fechar e reabrir.

### 0.16.6 · Foto na peça certa, 30/12/2026

- 4 testes novos em `npm test`: volta à peça certa em outra execução, anotação ausente, ilegível ou antiga e falha de leitura.
- BlueStacks, Android 9: refazer a foto pela galeria, desistir e repetir. Com o processo encerrado durante a escolha, a peça reabre com o nome editado e o aviso.

### 0.17.0 · Trocar a foto, 30/12/2026

- 1 teste novo em `npm test`: trocar a foto mantém histórico, plano e fixação, e uma falha ao gravar preserva a anterior.
- BlueStacks, Android 9: trocar pela galeria, descartar, trocar e salvar, fechar e reabrir.

### 0.18.0 · Várias fotos de uma vez, 30/12/2026

- Chrome: quatro arquivos com um ilegível, salvar, pular, tentar sair e concluir, com a contagem de peças conferida.
- BlueStacks, Android 9: escolher duas fotos na galeria do sistema, salvar a primeira e a segunda.

### 0.19.0 · Mais vocabulário, 30/12/2026

- 3 testes novos em `npm test`: nomes comuns, resistência à chuva e ocasiões.
- BlueStacks, Android 9: digitar “Capa de chuva” no cadastro e conferir os valores, e ver uma calça de alfaiataria antiga em “Conferir peças”.

### 0.20.0 · Uso em outro dia, 30/12/2026

- 2 testes novos em `npm test`: ordem do registro, repetição, data inválida e quando um plano pede confirmação.
- BlueStacks, Android 9: registrar um dia passado com uma peça para lavar, desfazer, confirmar um look agendado, e conferir calendário e estatísticas depois de reabrir.

### 0.21.0 · Ajustar com fotos, 30/12/2026

- BlueStacks, Android 9: trocar, incluir e retirar por foto, fixar, “Mostrar mais” com 24 peças de cima e leitura dos rótulos.

### 0.22.0 · Filtrar e ordenar, 30/12/2026

- 3 testes novos em `npm test`: situação e favoritas combinadas, ordem por nome e por uso, armário intacto.
- BlueStacks, Android 9: favoritas, para lavar, mais usadas com contagem, limpar filtros e busca sem os avisos.

### 0.23.0 · Mais de um acessório, 30/12/2026

- 6 testes novos em `npm test`: tipos, limite, fixação, sugestão com favorito, ordem das roupas, mala, gravação e backup.
- BlueStacks, Android 9: incluir três acessórios, trocar por um do mesmo tipo, fixar dois, favoritar, agendar e reabrir.

### 0.23.1 · Câmera e fotos reais, 31/12/2026

- 5 testes novos em `npm test`: permissão da câmera, cena com parede, cama, piso e cabo, recorte, enquadramento e cores.
- Moto G6 Plus, Android 9: relato do Luís na 0.23.0, com a câmera sem abrir e a foto da galeria sem reconhecimento.
- BlueStacks, Android 9: a câmera abre, recusar o armazenamento explica o motivo, e uma cena desenhada com cama, parede, piso e cabo é reconhecida, em pé e com a foto girada. A captura de uma foto pela câmera não foi feita no emulador e depende do aparelho.

### 0.23.2 · A foto real fica guardada, 31/12/2026

- Moto G6 Plus, Android 9, 0.23.1: a câmera abre e fotografa. A camiseta amarela saiu como “Bolsa” e “Vestido”. Cor certa nas duas. **Reconhecimento reprovado em aparelho.**
- BlueStacks, Android 9: foto da galeria e foto trocada ficam com o fundo, “Remover fundo” e “Restaurar fundo original” alternam, e a peça salva aparece no armário com a foto inteira.

### 0.24.0 · Gemini em teste, 31/12/2026

- BlueStacks, Android 9, com o servidor real do Google: chave falsa recusada com a orientação certa, nada guardado, cadastro e looks locais sem mudança.
- Chrome, com respostas simuladas: ligar, reconhecer, preencher peça, foto sem roupa, limite, segundo modelo, looks, próxima ideia, sem rede e desligar.
- **Não testado com chave real.**

### 0.24.1 · Gemini sem travar, 31/12/2026

- Moto G6 Plus, Android 9, 0.24.0, com chave real: **8 categorias certas em 8 peças**, conferidas nas fotos do backup. Um tênis falhou por demora em cerca de quatro tentativas.
- Chrome, com respostas simuladas: primeiro modelo travado e segundo preenchendo a peça.
- BlueStacks, Android 9: chave falsa recusada pelo servidor real do Google.

## Pendente em Android físico

- **Gemini, 0.24.1:** fotografar de novo o tênis. Se falhar, anotar o texto entre parênteses do aviso.
- **Gemini:** ligar com a sua chave, fotografar de 5 a 10 peças diferentes, inclusive a camiseta amarela, e anotar quantas categorias e cores saem certas. Depois, pedir ideias no Início e ver se os looks fazem sentido.
Os blocos estão em ordem de prioridade. Use um perfil de teste até terminar o bloco 1.

### 1. Antes de usar com roupas de verdade

- [ ] Instalar em um celular o APK mais recente, gerado por `npm run build:apk`, e cadastrar as primeiras peças.
- [ ] No Perfil, salvar o backup em uma pasta e enviar para outro app. Desistir da escolha e repetir. Apagar o perfil de teste, restaurar e conferir fotos, favoritos e histórico.
- [ ] Enviar o backup por um app de mensagens e pelo Google Drive, abrir no destino e restaurar.
- [ ] Repetir na 0.23.1 o que falhou no Moto G6 Plus: abrir a câmera, fotografar e cadastrar a camisa amarela sobre a cama.
- [ ] No APK, negar câmera e confirmar acesso à galeria. Autorizar câmera, fotografar e repetir após cancelar.
- [ ] Revisar máscara, desfazer recorte e corrigir cor. Salvar, fechar o aplicativo e confirmar persistência de fotos no SQLite.
- [ ] Com pouco espaço livre, tentar salvar uma peça. Esperado: aviso, formulário mantido e nova tentativa após liberar espaço.
- [ ] Em perfil descartável, excluir peça e conta. Verificar se os dados continuam ausentes após reinício.

### 2. Câmera e reconhecimento

- [ ] Cadastrar bermudas e calças reais, abertas e dobradas, e anotar quando o nome sair trocado.
- [ ] Fotografar roupa branca em lençol ou piso claro, com e sem margem. Anotar categoria sugerida, dúvidas e tempo de análise.
- [ ] Comparar o recorte de uma roupa com estampa ou renda antes e depois de salvar.
- [ ] Escolher de cinco a dez fotos reais de uma vez, revisar todas e medir o tempo por peça. Conferir se a ordem é a da escolha.
- [ ] Trocar a foto de uma peça pela câmera e conferir a nova em Início, Guarda-roupa e calendário.
- [ ] Com “Não manter atividades” ligado nas opções do desenvolvedor, refazer a foto de uma peça pela câmera e conferir se ela volta para a mesma peça.

### 3. Sugestões e clima

- [ ] Cadastrar camiseta, calça e dois tênis. Marcar um para lavar, verificar a única opção e indisponibilizar o outro. Esperado pedido de calçado.
- [ ] Reativar, fixar um item, trocar outro e confirmar que o fixado permanece. Confirmar bloqueio de cor e rejeição.
- [ ] Consultar cidade e revisar data, previsão e chuva. Com rede ausente, testar os campos manuais após o app estar aberto.
- [ ] Consultar a própria cidade e conferir o estado mostrado.
- [ ] Consultar a previsão em modo avião e com sinal fraco, e conferir a mensagem.
- [ ] Em Ajustar peças, retirar e incluir a camada, fixar duas peças, gerar outras sugestões e reabrir o app. As fixadas devem continuar.
- [ ] Em Ajustar peças, com um armário real, conferir se as fotos pequenas bastam para reconhecer cada peça.

### 4. Android 13 ou mais novo

- [ ] Lembretes no Android 13 ou mais novo: conceder e negar a permissão, inclusive depois de negar uma vez.
- [ ] Receber o aviso com o aparelho parado por horas e depois de reiniciar.
- [ ] Ver o ícone do aviso na barra de status.
- [ ] Em Android 13 ou mais novo, conferir a abertura e o teclado, com navegação por gestos e por botões.

### 5. Tela, teclado e acessibilidade

- [ ] Rolar o Guarda-roupa com um armário real e observar travamentos.
- [ ] Digitar preço com vírgula no teclado do aparelho.
- [ ] Conferir peças brancas e pretas em tela OLED e com brilho baixo.
- [ ] Com TalkBack, conferir se a confirmação é lida inteira antes de sumir.
- [ ] Alternar o tema do aparelho com o app em Automático. Conferir barra de status, teclado e leitura no sol. Conferir o ícone em formatos diferentes.
- [ ] Validar navegação com botão voltar, TalkBack, fonte ampliada, pouca memória, rotação da câmera e interrupção durante captura.

### 6. Agenda, lavanderia e mala

- [ ] Agendar um look para o dia seguinte, deixar o app em segundo plano durante a noite e conferir o Início pela manhã.
- [ ] Registrar um uso, mandar duas peças para lavar, fechar e reabrir o app. Conferir a Lavanderia e liberar uma peça e depois todas.
- [ ] Excluir uma peça já usada e conferir o calendário.
- [ ] Montar uma mala com a previsão real e outra com clima digitado. Marcar peças, fechar, reabrir e colocar os looks na agenda. Medir o tempo com o armário cheio.

### 7. Depois de alguns dias de uso

- [ ] Recusar looks com motivo por alguns dias e avaliar se as sugestões melhoram.
- [ ] Agendar um look para a semana e comparar o aviso com o clima do dia.
- [ ] Registrar o uso por uma semana e avaliar se a pausa de quatro dias é adequada.
- [ ] Conferir se as jaquetas alternadas fazem sentido em um armário real.
- [ ] Conferir as sugestões com cores escritas à mão em um armário real.
- [ ] Favoritar looks do próprio armário e conferir se a explicação faz sentido.
- [ ] Em um dia acima de 32°, conferir se as sugestões do Início estão leves o bastante.
- [ ] Usar por alguns dias e conferir se o aviso de clima antigo aparece na hora certa.
- [ ] Depois de 30 dias de uso real, conferir se a lista de esquecidas faz sentido e se o toque responde rápido.
- [ ] Tocar em “Estou com frio” e “Estou com calor” em dias diferentes. Conferir se o look muda como esperado e se volta ao normal no dia seguinte.
- [ ] Consultar um dia de manhã fria e tarde quente e conferir a máxima e as peças leves. Comparar Academia, Praia, Barzinho e Casamento com o próprio armário e anotar escolhas estranhas.
- [ ] Marcar dois acessórios como favoritos e avaliar se as sugestões com os dois fazem sentido.
- [ ] Registrar o uso de ontem pelo calendário e conferir se as sugestões de hoje evitam as mesmas peças.
