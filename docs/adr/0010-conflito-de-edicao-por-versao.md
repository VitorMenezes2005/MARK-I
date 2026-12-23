# ADR 0010: conflito de edição detectado por número de versão
Status: aceito

## Contexto
A mesma nota pode ser editada em dois aparelhos, e o segundo a salvar deve ser avisado, sem sobrescrever o primeiro (CA-09).

## Opções
1. Número de versão, conferido e incrementado a cada gravação.
2. Data da última alteração, conferida a cada gravação.
3. Bloquear a nota enquanto alguém a edita.

## Decisão
Opção 1. A comparação é exata e não depende de relógio. O bloqueio poderia prender a nota se um aparelho perdesse a conexão.

## Consequências
- Ganho: nenhuma edição some sem aviso.
- Custo: toda gravação precisa informar a versão, e a pessoa resolve o conflito manualmente. Mitigação: conferir a versão no banco e manter na tela o texto não salvo.
