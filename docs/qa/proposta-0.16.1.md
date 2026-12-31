# Proposta depois da 0.16.1

30/12/2026. Cinco correções e sete melhorias, feitas nesta ordem, uma por versão, com testes automáticos e reteste no BlueStacks. F01, F02 e M03 foram reproduzidas rodando as regras com um armário inventado. As outras vieram da leitura do código.

| Item | O que é | O que muda |
| --- | --- | --- |
| F01 | “Muito quente” e “Pouco quente” ajustavam as sugestões para sempre | O ajuste vale por 30 dias |
| F02 | A busca exigia o texto exato, e “camisa preta” não achava “Camisa” de cor “Preto” | Aceitar plural, feminino e qualquer ordem, e buscar por categoria e estilo |
| F03 | Sair de Montar look ou do Perfil sem salvar descartava as mudanças sem aviso | Perguntar antes de sair |
| F04 | “Limpar recusas” e “Remover” apagavam com um toque, sem volta | Oferecer “Desfazer” |
| F05 | Se o Android fechasse o app ao refazer uma foto, ela voltava como peça nova | Lembrar qual peça estava sendo fotografada |
| M01 | Só dava para trocar a foto de uma peça se ela tivesse sumido | Trocar a foto na edição |
| M02 | Cadastro de uma foto por vez | Escolher várias na galeria e revisar em sequência |
| M03 | Nomes comuns não eram reconhecidos | Ampliar o vocabulário e marcar “Resiste à chuva” pelo nome |
| M04 | O uso só podia ser registrado no próprio dia | Registrar em um dia passado, pelo calendário |
| M05 | Ajustar peças mostrava só nomes | Mostrar as fotos das opções |
| M06 | O Guarda-roupa só filtrava por categoria | Filtrar por situação e favoritas, e ordenar |
| M07 | Cabia um acessório por look | Aceitar mais de um, em sugestões, mala e backup |

Ficam para depois do teste no celular: ajuste fino dos pesos das sugestões e do reconhecimento por foto, que dependem de roupas reais.
