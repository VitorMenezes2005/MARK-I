# ADR 0011: uma categoria por nota, em tabela própria
Status: aceito

## Contexto
Cada nota tem no máximo uma categoria, opcional e criada pelo dono, e o mural filtra por ela (CA-10 e CA-11).

## Opções
1. Tabela de categorias, com a nota apontando para uma delas.
2. Nome da categoria escrito na própria nota.
3. Várias etiquetas por nota, com uma tabela de ligação.

## Decisão
Opção 1. Garante o limite de uma categoria e permite renomeá-la em um só lugar. Várias etiquetas não fazem parte da spec.

## Consequências
- Ganho: o nome não se repete nem fica diferente entre notas.
- Custo: permitir várias categorias no futuro exige migrar os dados. Mitigação: a migração é direta, porque cada nota viraria uma linha na tabela de ligação.
