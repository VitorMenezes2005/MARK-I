# ADR 0018: lembrete de data marcada ou de repetição em um dia
Status: aceito

## Contexto
A pessoa ativa o lembrete só nas notas que quiser e define quando será avisada (CA-12 e CA-13).

## Opções
1. Dois tipos: um aviso em dia e hora marcados, ou avisos a cada X horas em um único dia.
2. Lembrete único, diário ou semanal.
3. Repetição entre uma data inicial e uma final.

## Decisão
Opção 1. É o que o dono do projeto definiu. A repetição começa no horário em que a nota foi registrada e só ocorre das 06:00 às 23:00.

## Consequências
- Ganho: nenhum lembrete se repete sem fim nem avisa de madrugada por repetição.
- Custo: uma nota registrada tarde gera poucos avisos no dia, ou nenhum, e não há aviso recorrente em vários dias. Mitigação: mostrar os horários previstos antes de salvar e recusar o lembrete em que nenhum aviso caiba.
