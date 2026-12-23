# ADR 0015: cadastro sem confirmação de e-mail
Status: aceito

## Contexto
A pessoa informa e-mail e senha e precisa começar a usar o site com o menor número de passos (CA-01).

## Opções
1. Entrar logo após o cadastro, sem confirmar o e-mail.
2. Exigir a confirmação antes do primeiro acesso.
3. Entrar logo e pedir a confirmação depois.

## Decisão
Opção 1. O dono do projeto quer um cadastro simples, em que o login só confere o e-mail e a senha. A redefinição de senha por e-mail continua existindo.

## Consequências
- Ganho: a pessoa cria a primeira nota sem sair do site.
- Custo: alguém pode usar o e-mail de outra pessoa, e quem errar o próprio e-mail não consegue redefinir a senha. Mitigação: mostrar o e-mail digitado na tela logo após o cadastro.
