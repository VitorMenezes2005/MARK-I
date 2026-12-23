# ADR 0003: lembrete guardado em horário local com fuso
Status: substituído pelo ADR 0017

## Contexto
Um lembrete diário ou semanal precisa manter o mesmo horário local, mesmo com horário de verão (CA-13).

## Opções
1. Guardar só o instante em UTC.
2. Guardar o horário local e o fuso, e calcular o próximo envio em UTC.
3. Guardar o horário local e usar um fuso único para todos.

## Decisão
Opção 2. É a única que preserva o horário escolhido em qualquer fuso e ainda permite buscar os lembretes vencidos por um instante em UTC (`next_at`).

## Consequências
- Ganho: "todo dia às 9h" continua às 9h depois de uma mudança de horário.
- Custo: `next_at` precisa ser recalculado a cada ocorrência, e há horários que não existem ou se repetem na virada. Mitigação: fazer o cálculo só no banco, com testes para essas datas.
