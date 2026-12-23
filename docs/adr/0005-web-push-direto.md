# ADR 0005: notificações por Web Push direto
Status: aceito

## Contexto
O lembrete chega como notificação no celular, abre a nota ao ser tocado e precisa funcionar no iPhone (CA-18 e CA-19).

## Opções
1. Web Push direto, com chaves VAPID próprias.
2. Web Push por um intermediário, como o Firebase Cloud Messaging.
3. Lembrete por e-mail.

## Decisão
Opção 1. Usa o padrão dos navegadores, sem conta nem biblioteca de um intermediário. O e-mail foi descartado na escolha do canal.

## Consequências
- Ganho: um fornecedor a menos e nenhum custo por envio.
- Custo: a entrega não é garantida, o iPhone exige o site na tela de início, e trocar a chave VAPID obriga todos a reativarem os avisos. Mitigação: testar em aparelhos reais antes de construir os lembretes e guardar uma cópia segura da chave, fora do repositório.
