# ADR 0007: site instalável (PWA) em React, Vite e TypeScript
Status: aceito

## Contexto
O uso é principalmente no celular, em TypeScript, com notificações que no iPhone exigem o site na tela de início (CA-19 e não funcionais).

## Opções
1. Site instalável em React com Vite.
2. Site com páginas geradas no servidor, como em Next.js.
3. Aplicativo nativo nas lojas.

## Decisão
Opção 1. Um só código atende celular e computador, e as notas são privadas, então gerar páginas no servidor para buscadores não ajuda. Aplicativo em loja está fora do escopo.

## Consequências
- Ganho: nada para instalar pela loja e nenhum servidor de páginas para manter.
- Custo: no iPhone, a pessoa precisa adicionar o site à tela de início para receber avisos. Mitigação: mostrar o passo a passo ao ativar o primeiro lembrete.
