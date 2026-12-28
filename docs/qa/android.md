# QA • Veste. 0.1.0

## Executado no computador

- Node 24.13.1. Oito testes de domínio em `npm test`, TypeScript, ESLint, verificação de versões Expo e 20 verificações do Expo Doctor aprovadas.
- Exportação Android Hermes e web concluídas. O manifesto Android e o bundle de desenvolvimento foram atendidos pelo Metro. Nenhum APK foi compilado.
- Consulta real de Curitiba pelo adaptador Open-Meteo, das 20h à 1h. Teste automatizado usa dados fixos para verificar a virada do dia.
- Chrome em 390 × 844. Perfil, importação de seis imagens, correção, cadastro sequencial, grade, seleção de ocasião, favorito, ajustes, registro de uso, agenda e reabertura do favorito após recarga. A página web não define favicon. Os registros visuais são [prévias web](../telas/v0.1.0).
- Rede densa treinada com 60 mil exemplos. No teste padronizado de 10 mil imagens Fashion-MNIST, 87,75% em dez rótulos e 93,75% nos seis grupos da interface. Em seis imagens sintéticas do protótipo, o primeiro teste acertou quatro grupos. Após ajuste de contraste, cinco dos seis grupos na mesma amostra. A calça dobrada foi classificada como camisa. Não extrapolar essas métricas para fotos reais.

Para refazer as imagens com Chrome instalado e Python com Playwright, rode `npx expo export --platform web --output-dir .cache/web` e `python scripts/capturas.py`. O script usa o protótipo histórico, inicia servidor local temporário e sobrescreve os prints de 0.1.0. Atualize o destino para novas versões.

### Correções de armazenamento, 28/12/2026, ainda sem versão

- 21 testes em `npm test`, sendo 13 de armazenamento. Antes da correção, 7 dos 12 testes iniciais falhavam. TypeScript, ESLint e exportações web e Android concluídos.
- Chrome em 390 × 844 com falhas injetadas no localStorage: perfil, cadastro, favorito e exclusão com gravação recusada e repetida; foto apagada, abertura, reparo pela galeria e recarga; exclusão interrompida e concluída ao reabrir. SQLite nativo e falta real de espaço não foram testados.

## Pendente em Android físico

- [ ] Abrir via Expo Go, negar câmera e confirmar acesso à galeria. Autorizar câmera, fotografar e repetir após cancelar.
- [ ] Revisar máscara, desfazer recorte e corrigir cor. Salvar, fechar o aplicativo e confirmar persistência de fotos no SQLite.
- [ ] Cadastrar camiseta, calça e dois tênis. Marcar um para lavar, verificar a única opção e indisponibilizar o outro. Esperado pedido de calçado.
- [ ] Reativar, fixar um item, trocar outro e confirmar que o fixado permanece. Confirmar bloqueio de cor e rejeição.
- [ ] Consultar cidade e revisar data, previsão e chuva. Com rede ausente, testar os campos manuais após o app estar aberto.
- [ ] Validar navegação com botão voltar, TalkBack, fonte ampliada, pouca memória, rotação da câmera e interrupção durante captura.
- [ ] Com pouco espaço livre, tentar salvar uma peça. Esperado: aviso, formulário mantido e nova tentativa após liberar espaço.
- [ ] Em perfil descartável, excluir peça e conta. Verificar se os dados continuam ausentes após reinício.
