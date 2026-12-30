# 02. Sala do rei e personagens

**Status:** concluído, em um navegador só

## Regras

- O dono cria a sala e é o rei. Entram até 8 membros.
- Cada membro escolhe um dos 9 personagens. Dentro do time, não repete.
- O rei inicia quando quiser. Quem não escolheu recebe um personagem livre; as vagas vazias viram bots.
- O time vermelho é um rei e 8 personagens, todos bots.
- O personagem é controlado diretamente. Ao morrer, volta depois de uma espera que cresce com a partida.

- A tela da sala é a visão do rei: sem escolha de personagem nem cadastro de membros. A tela do membro vem com a entrada online.

## Medido

Com espera fixa de 8 s, as partidas passavam de 10 minutos. Com a espera crescente, 17 partidas simuladas duraram de 4 a 7 minutos.

## Próximo passo: online

Um servidor (WebSocket) guarda a sala e roda a engine. As funções de `sala.ts` já recebem o id de quem age e devolvem
o motivo da recusa. Falta trocar `voce`/`seu` (um por navegador) por conexões e enviar o estado aos clientes.
