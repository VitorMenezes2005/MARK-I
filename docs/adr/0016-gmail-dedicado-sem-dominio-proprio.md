# ADR 0016: e-mail por Gmail dedicado, sem domínio próprio
Status: aceito

## Contexto
A redefinição de senha precisa enviar e-mail a qualquer pessoa cadastrada, com custo zero e até 100 usuários (CA-04 e não funcionais). O ADR 0012 condicionava o domínio próprio a essa escolha.

## Opções
1. Conta Gmail só para a MARK I, ligada ao Supabase por SMTP.
2. Serviço de envio com um único endereço verificado, como o SMTP2GO.
3. Domínio próprio com um serviço de envio.

## Decisão
Opção 1. O volume é baixo, não há custo, e a mensagem sai dos servidores do próprio Gmail. Sem domínio, o site fica no endereço gratuito do Cloudflare Pages.

## Consequências
- Ganho: nenhum gasto para lançar.
- Custo: o Google pode limitar ou suspender a conta, o que para a redefinição de senha, e trocar o endereço do site depois obriga todos a reativarem os avisos. Mitigação: usar a conta só para esses e-mails, guardar a senha de app apenas no Supabase e decidir sobre um domínio antes de divulgar o site.
