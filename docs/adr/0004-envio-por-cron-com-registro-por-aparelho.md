# ADR 0004: envio por cron, com registro por aparelho
Status: aceito

## Contexto
Os lembretes devem sair em até 2 minutos, sem processamento duplicado, com até 3 tentativas e retomada após uma parada (CA-14 a CA-17).

## Opções
1. Cron no banco (`pg_cron`) a cada minuto, que chama uma Edge Function e registra o envio por aparelho.
2. Fila de mensagens, com uma mensagem agendada por envio.
3. Agendador externo que chama a função de envio.

## Decisão
Opção 1. Cabe no plano gratuito e mantém agenda e registro no mesmo banco. O registro por aparelho permite tentar de novo só onde falhou.

## Consequências
- Ganho: nenhum serviço adicional, e cada envio pode ser consultado.
- Custo: os lembretes param se o Supabase pausar o projeto, e uma queda entre o envio e o registro pode repetir um aviso. Mitigação: seguir o ADR 0019 para a pausa e usar a `tag` da notificação para substituir a repetida que ainda estiver na tela.
