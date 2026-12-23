# ADR 0012: domínio próprio desde o lançamento
Status: substituído pelo ADR 0016

## Contexto
A permissão de notificação e a instalação na tela de início ficam presas ao endereço do site (CA-14 e CA-19). A spec só aceita pagar um domínio se o envio de e-mail exigir.

## Opções
1. Usar o endereço gratuito do Cloudflare Pages.
2. Usar um domínio próprio desde o lançamento.
3. Lançar no endereço gratuito e trocar depois.

## Decisão
Opção 2, se o envio de e-mail exigir um domínio. Como ele já seria pago, usá-lo também no site evita que todos reativem os avisos depois. Se não exigir, vale a opção 1.

## Consequências
- Ganho: o endereço não muda depois que as pessoas ativam os avisos.
- Custo: anuidade do domínio, e perdê-lo derruba o site e os e-mails. Mitigação: ativar a renovação automática e escolher o serviço de e-mail antes do lançamento.
