# ADR 0014: cerca de 1 minuto entre tentativas de envio
Status: aceito

## Contexto
Uma falha temporária é tentada até 3 vezes no total, mas faltava definir o intervalo (CA-16). O envio deve ocorrer em até 2 minutos (CA-14).

## Opções
1. Tentar as 3 vezes em seguida, na mesma execução.
2. Esperar cerca de 1 minuto, até a próxima execução do cron.
3. Aumentar a espera a cada tentativa, como 1, 5 e 15 minutos.

## Decisão
Opção 2. Dá tempo para uma falha curta passar e aproveita o ritmo do cron (ADR 0004). O limite do CA-14 vale só para a primeira tentativa.

## Consequências
- Ganho: não exige outro agendador, e o atraso das novas tentativas é curto.
- Custo: uma indisponibilidade de vários minutos esgota as 3 tentativas, e aquele aviso se perde. Mitigação: registrar a falha e manter agendadas as próximas repetições.
