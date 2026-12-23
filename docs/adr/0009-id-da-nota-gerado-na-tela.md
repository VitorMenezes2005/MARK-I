# ADR 0009: id da nota gerado na tela
Status: aceito

## Contexto
Se a resposta do servidor se perder, a pessoa pode reenviar uma nota que já foi salva, e isso não pode criar uma segunda (CA-07).

## Opções
1. A tela gera o `id` (UUID) e o repete no reenvio.
2. O servidor gera o `id`, e a tela manda uma chave de envio separada.
3. O servidor recusa textos iguais enviados em sequência.

## Decisão
Opção 1. A chave primária já impede a duplicação, sem coluna extra. A opção 3 impediria a pessoa de criar duas notas iguais de propósito.

## Consequências
- Ganho: reenviar o mesmo formulário é seguro.
- Custo: a tela precisa manter o `id` até a confirmação e tratar "já existe" como sucesso. Mitigação: só considerar sucesso se a nota existente for da própria pessoa, e testar a perda da resposta.
