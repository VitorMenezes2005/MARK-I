# ADR 0002: contas com Supabase Auth, por e-mail e senha
Status: aceito

## Contexto
A pessoa se cadastra e entra com e-mail e senha, e pode redefinir a senha por e-mail (CA-01, CA-03 e CA-04). O cadastro não exige confirmação (ADR 0015).

## Opções
1. Supabase Auth com e-mail e senha.
2. Login social, como o do Google.
3. Login próprio, com senhas guardadas por nós.

## Decisão
Opção 1. Atende ao cadastro simples escolhido para o produto, já se integra ao RLS (ADR 0001) e evita construir o tratamento de senhas.

## Consequências
- Ganho: cadastro, sessão e redefinição prontos, com a senha guardada como hash.
- Custo: todas as tabelas dependem do `user_id` do Supabase, e o e-mail de redefinição exige um SMTP próprio, porque o envio embutido só atende membros do projeto. Mitigação: usar SMTP padrão, que permite trocar de fornecedor sem mudar o cadastro.
