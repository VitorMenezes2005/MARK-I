# ADR 0006: tela hospedada no Cloudflare Pages
Status: aceito

## Contexto
A tela é um site estático com login por senha e precisa de hospedagem gratuita (não funcionais: custo zero e tela no Cloudflare Pages).

## Opções
1. Cloudflare Pages.
2. GitHub Pages.
3. Vercel.

## Decisão
Opção 1. É gratuito e publica a partir do repositório do GitHub. O GitHub orienta a não usar o Pages para enviar senhas, e o cron do plano gratuito da Vercel, de uma vez por dia, não traria vantagem.

## Consequências
- Ganho: publicação a partir do repositório, sem custo.
- Custo: mais uma conta para administrar, com limite de 500 publicações por mês. Mitigação: manter a tela como arquivos estáticos, que podem ir para outra hospedagem.
