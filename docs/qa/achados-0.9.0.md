# Achados do teste no BlueStacks · Veste. 0.9.0

29/12/2026. APK em modo release, gerado neste computador a partir da branch `feature`, em Android 9 (API 28). **Correção em 29/12:** esta rodada foi registrada como 415 × 900 dp, mas o emulador ignorou o ajuste de densidade e a tela tinha 553 × 1200 dp, mais larga que um celular. As telas foram repetidas em 360 × 780 dp a partir da 0.9.2, o que revelou o P14. Perfil fictício e nove imagens sintéticas. As correções posteriores estão marcadas em cada item.

**Resultado:** dos 67 itens testados, 55 passaram, 9 passaram com ressalva e 3 falharam. Outros 7 dependem de aparelho físico. Nenhum fechamento inesperado e nenhum erro de JavaScript no registro do Android. Detalhe por item no [checklist](checklist-0.9.0.md).

## Erros críticos

### P01 · O projeto não gera APK por causa do ponto no nome

**Corrigido na 0.9.1** e retestado no BlueStacks em 29/12.

O Gradle recusa projeto com nome terminado em ponto: `The project name 'Veste.' must not start or end with a '.'`. O nome vem de app.json e deve afetar também a build na nuvem.

**Correção sugerida:** um pequeno plugin de configuração que defina `rootProject.name` como `Veste`, mantendo “Veste.” como nome visível.

### P02 · O projeto não gera APK por causa de uma dependência indireta

**Corrigido na 0.9.1** e retestado no BlueStacks em 29/12.

O npm instalou react-native-worklets 0.15.0 e react-native-reanimated 4.9.0. O Expo SDK 58 espera 0.13.3 e 4.7.1, e a compilação nativa falha com `Define WORKLETS_STABLE_API_TARGET`. O Expo Doctor passava em 20 de 20 e não acusou.

**Correção sugerida:** declarar as duas versões esperadas em package.json. O APK testado usa essas versões.

### P03 · Desistir do envio conta como backup feito

**Corrigido na 0.9.1** e retestado no BlueStacks em 29/12.

**Passos:** Perfil › Enviar para outro app › voltar sem escolher um app. **Resultado:** aparece “Backup concluído” e a data do último backup é gravada, sem nenhum arquivo guardado. A pessoa pode apagar o perfil confiando nele. O Android não informa ao app se o envio foi concluído.

**Correção sugerida:** no envio, não gravar a data nem dizer “concluído”. Só “Salvar em uma pasta”, que confere o arquivo gravado, deve contar. [Captura](achados-0.9.0/p03-backup-falso.png).

## Erros importantes

### P04 · O teclado cobre o campo em edição

**Corrigido na 0.9.2** e retestado no BlueStacks em 29/12.

Em Montar look, “Chuva %” some atrás do teclado. Na mala, mínima e máxima ficam cortadas. A tela não encolhe quando o teclado abre. Os campos numéricos também abrem o teclado de letras, porque o tipo usado em src/ui.tsx só existe no iPhone.

**Correção sugerida:** ajustar a área visível à altura do teclado, também no Android, e usar `decimal-pad` ou `number-pad`. Conferir temperaturas negativas. [Captura](achados-0.9.0/p04-teclado.png).

### P05 · A abertura mostra o desenho padrão do Expo e pisca claro no tema escuro

**Corrigido na 0.9.2** e retestado no BlueStacks em 29/12, com vídeo da abertura.

Ao abrir, aparecem círculos e linhas do modelo do Expo, sobre fundo claro, mesmo com Escuro salvo. Só ocorre no APK.

**Correção sugerida:** configurar a tela de abertura com a camiseta da marca e cores claro e escuro. Manter essa tela até ler o tema salvo. [Captura](achados-0.9.0/p05-abertura.png).

## Pontos de atenção

**Todos corrigidos na 0.9.3** e retestados no BlueStacks em 29/12, em 360 × 780 dp: 21 verificações, 21 aprovadas. O P10 foi conferido com as mesmas imagens desenhadas. Falta medir com fotos reais.

| Nº | O que acontece | Sugestão |
| --- | --- | --- |
| P06 | Com as peças na lavanderia, o Início diz “Vamos montar seu primeiro look?” e destaca “Adicionar peça”. [Captura](achados-0.9.0/p06-lavanderia.png) | Outro título quando já há peças e “Liberar lavanderia” como ação principal |
| P07 | “Salvo às” aparece uma hora adiantado, no Android 9. A causa provável é a regra antiga de horário de verão. O dia usado na agenda está certo. A data do último backup usa a mesma formatação e pode errar após as 23h | Montar hora e data com os valores locais, sem a formatação do sistema |
| P08 | Com o app aberto de um dia para o outro, o Planejamento continua no dia anterior e impede agendar até tocar em hoje | Avançar a seleção quando o dia mudar |
| P09 | Voltar durante a edição de uma peça descarta as mudanças sem avisar | Perguntar antes, só se houver mudança |
| P10 | Bermudas desenhadas para o teste saíram com nome “Calça” e aquecimento médio, embora na categoria certa | Repetir com fotos reais. Diferenciar pelo comprimento ou perguntar |
| P11 | O Início mostra peças fixadas junto de um look planejado que não as contém | Esconder os fixados enquanto o planejado estiver na tela |
| P12 | O APK pede permissão para se sobrepor a outros apps, que o Veste. não usa | Incluir `SYSTEM_ALERT_WINDOW` em blockedPermissions |
| P13 | O APK de teste usa uma chave de desenvolvimento. Um APK futuro com outra chave exige desinstalar, o que apaga os dados | Criar a chave definitiva antes do uso real e fazer backup em pasta antes de trocar |
| P14 | Em celular de 360 dp com fonte grande, “Guarda-roupa” e “Planejamento” quebram na barra de abas e o cartão do clima passa da borda | Limitar a ampliação na barra de abas e deixar o cartão quebrar linha |

## Sugestões de melhoria

Desenvolvidas uma por versão e testadas no BlueStacks.

| Nº | Sugestão | Motivo |
| --- | --- | --- |
| S01 · feita na 0.9.4 | Mostrar a data da previsão e avisar quando for de outro dia | 38 dias depois, o Início ainda sugeria com o mesmo clima, só com “salvo às 10:07” |
| S02 · feita na 0.9.5 | Separar “sem internet” de “cidade não encontrada” | A mensagem é a mesma nos dois casos |
| S03 · feita na 0.9.6 | Priorizar a peça leve no dia mais quente da mala | Dia de até 41° recebeu calça, e a bermuda foi para o de 34° |
| S04 · feita na 0.9.7 | Manter o motivo da sugestão depois de favoritar | O texto vira uma lista como “Camiseta preta Preto”, com cor repetida |
| S05 · feita na 0.9.8 | Fechar sozinhos os avisos de sucesso | “Look agendado” continuava na tela no dia seguinte |
| S06 · feita na 0.9.9 | Reduzir as fotos recortadas | A jaqueta ocupa 575 KB, e sete peças geram backup de 1,2 MB |
| S07 · feita na 0.9.10 | Contraste para peça branca no tema claro | A bermuda branca quase some no fundo branco |
| S08 · feita na 0.9.11 | Corrigir “1 de 1 sugestões” | Concordância |

## Só em Android físico

- [ ] Fotografar com a câmera: orientação, foco, luz real e retorno ao app em aparelho com pouca memória (B4).
- [ ] Salvar uma peça com o armazenamento quase cheio (B11).
- [ ] Salvar e reabrir o backup pelo Google Drive, e enviar por um app de mensagens (D7).
- [ ] Virar uma noite real com o app em segundo plano (F5).
- [ ] Ler no sol e em tela OLED (L4).
- [ ] Cadastro completo com TalkBack (M6). Os botões com ícone expõem um caractere extra no nome. Ouvir se ele atrapalha.
- [ ] Tempo de abertura e de análise em aparelho de entrada (M7). No emulador, até 2,5 s por foto, com a medição incluída.
- [ ] Repetir em Android 13 ou mais novo: teclado, gesto de voltar, ícone de uma cor, seletor de fotos e barras do sistema. O emulador é Android 9.
- [ ] Atualizar da 0.9.3 para uma versão seguinte, por cima, e conferir se os dados continuam.
- [ ] Reconhecimento com fotos reais de roupas. As imagens deste teste são sintéticas.

## Como o APK foi gerado

JDK 17, Android SDK 37 e NDK 27.1, em uma cópia do projeto. Além de P01 e P02, o Windows limita caminhos a 260 caracteres, então a cópia precisou ficar em uma pasta curta, sem acentos. O build é local e não usa conta da Expo.

## Ordem sugerida

1. P03, porque dá falsa segurança sobre os dados.
2. P01 e P02, para o projeto gerar APK sem contornos.
3. P04 e P05, que aparecem no primeiro uso.
4. P06 a P14, e depois as sugestões.
