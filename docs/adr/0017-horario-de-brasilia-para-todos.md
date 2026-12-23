# ADR 0017: horário de Brasília para todos os lembretes
Status: aceito

## Contexto
A pessoa escolhe dia e hora do aviso, e o sistema precisa saber a que fuso eles se referem (CA-12 e CA-13).

## Opções
1. Horário de Brasília para todos.
2. Fuso em que cada lembrete foi criado (ADRs 0003 e 0013).
3. Fuso atual do aparelho.

## Decisão
Opção 1. O dono do projeto definiu o horário de Brasília. Uma regra única dispensa guardar o fuso em cada lembrete.

## Consequências
- Ganho: cálculo e testes mais simples.
- Custo: quem está em outro fuso, como o de Manaus, recebe o aviso em outra hora local. Mitigação: mostrar "horário de Brasília" ao lado do campo e usar o fuso `America/Sao_Paulo` no banco, que acompanha mudanças oficiais.
