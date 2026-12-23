# ADR 0019: Supabase gratuito, aceitando o risco de pausa
Status: aceito

## Contexto
O plano gratuito pausa projetos com pouca atividade no banco durante uma semana, e um projeto pausado não envia lembretes (CA-14, CA-17 e custo zero nos não funcionais).

## Opções
1. Plano gratuito, com alerta e reativação manual.
2. Plano pago desde o lançamento.
3. Plano gratuito com chamadas automáticas só para manter o projeto ativo.

## Decisão
Opção 1. O uso diário do site costuma bastar para evitar a pausa, e o custo continua zero. A opção 3 não é garantida: há relato de aviso de pausa mesmo com chamadas diárias.

## Consequências
- Ganho: nenhum gasto mensal com o banco.
- Custo: com poucas pessoas usando, o projeto pode pausar, e os lembretes param até a reativação. Mitigação: acompanhar o e-mail de aviso do Supabase, criar o alerta do PR 9 antes do lançamento e rever este ADR se a pausa se repetir.
