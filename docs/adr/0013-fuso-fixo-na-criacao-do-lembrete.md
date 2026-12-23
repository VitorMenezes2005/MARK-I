# ADR 0013: lembrete segue o fuso em que foi criado
Status: substituído pelo ADR 0017

## Contexto
O lembrete mantém o mesmo horário local, mas faltava definir o que acontece quando a pessoa viaja para outro fuso (CA-13).

## Opções
1. Manter o fuso em que o lembrete foi criado.
2. Seguir o fuso atual do aparelho.
3. Perguntar à pessoa quando o fuso mudar.

## Decisão
Opção 1. É previsível e não depende de abrir o site durante a viagem nem de escolher entre aparelhos em fusos diferentes.

## Consequências
- Ganho: o momento do envio não muda sem uma ação da pessoa.
- Custo: em viagem, o aviso das 9h pode chegar em outra hora local. Mitigação: mostrar o fuso do lembrete quando for diferente do fuso do aparelho.
