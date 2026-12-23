# ADR 0001: regra de acesso no banco, com RLS
Status: aceito

## Contexto
Todas as contas compartilham as mesmas tabelas, e cada pessoa só pode acessar os próprios dados (CA-26 e CA-27).

## Opções
1. Row Level Security (RLS) no Postgres, com a tela acessando o banco direto.
2. Servidor próprio que confere o dono em cada pedido.
3. Servidor próprio e RLS juntos.

## Decisão
Opção 1. A regra fica em um só lugar e vale para todo acesso feito pela tela, sem um servidor extra para manter com até 100 usuários.

## Consequências
- Ganho: esquecer um filtro na tela não expõe dados de outra pessoa.
- Custo: uma regra errada ou ausente expõe a tabela inteira, e funções que usam a chave de administração ignoram o RLS. Mitigação: testes de isolamento entre dois usuários em todas as tabelas e chaves estrangeiras compostas com `user_id`.
