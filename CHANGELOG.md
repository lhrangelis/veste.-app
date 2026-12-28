# Histórico de versões

## Não lançado

- Uma foto ausente ou ilegível não impede mais a abertura do armário. A peça aparece como “Sem foto” e pode ser fotografada de novo sem perder os outros dados.
- As telas só confirmam uma ação depois da gravação. Em caso de falha, o app avisa, mantém o formulário e permite repetir.
- Uma falha ao gravar restaura a foto anterior ou remove a foto solta. Exclusões de fotos interrompidas terminam na próxima gravação ou abertura.
- Modelo local treinado de novo com peças espelhadas e inclinadas, pares de calçado e bermudas simuladas. Reconhece calçado com o bico para os dois lados e passa a sugerir “Bermuda”.
- Contorno próprio para fotos com pouco contraste, como roupa branca em fundo claro. Nesses casos a foto original é mantida, sem recorte automático.
- Em caso de dúvida, o app deixa nome e categoria em branco e pede a escolha, em vez de arriscar um palpite.
- 13 testes de armazenamento com falhas simuladas. Nenhuma mudança nos dados salvos pela 0.1.0.

## 0.1.0 · 27/12/2026 · MVP Android para Expo Go

- Perfil local e preferências de estilo, temperatura, cor e exclusões.
- Foto por câmera ou galeria, recorte por contraste, classificação local, revisão e cadastro sequencial.
- Armário em grade com busca, filtros, edição, favoritos, situação e exclusão.
- Consulta Open-Meteo por cidade, horário e mínima da janela. Alternativa manual.
- Até cinco combinações, ajuste de formalidade, fixação, substituição individual, rejeição, favoritos, uso e agendamento.
- Testes de domínio, [nove capturas web](docs/telas/v0.1.0) e [pendências de aparelho](docs/qa/android.md).

## 0.0.0 · Concepção

[Especificação, wireframes e telas](docs/historico/prototipo/Veste.md) e [protótipo HTML](docs/historico/prototipo/Veste.html). Essa etapa usava dados simulados.
