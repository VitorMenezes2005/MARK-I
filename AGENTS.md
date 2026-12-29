# MARK I

Mural de notas privadas com lembretes por notificação, usado principalmente no celular.
Site instalável em React com Supabase, por enquanto só local. O projeto na nuvem e o Cloudflare Pages ainda não estão configurados.
Spec: `docs/spec.md`. Decisões: `docs/adr/` (ignore as substituídas). Plano: `docs/plan.md`.

## Comandos

- `npm run dev`, `npm run build`, `npm run preview`
- `npm run check`: formatação, lint, tipos e testes. Rode antes de concluir qualquer tarefa.
- Separados: `npm run lint`, `npm test`, `npm run format:check`. Para corrigir: `npm run format`.
- `npm run test:integration`: testes `*.integration.test.ts` contra o Supabase local, fora do `check`. Exige Docker e `npm run db:start`; para parar, `npm run db:stop`.

## Regras

- `src/` ainda não tem subpastas: página, estilo e testes ficam direto nela, com o teste ao lado do arquivo.
- A tela acessa o banco direto, e o RLS é a única barreira. Toda tabela nova exige RLS, chave estrangeira composta com `user_id` e teste de isolamento entre dois usuários.
- A tela gera o `id` da nota e o repete no reenvio. "Já existe" só é sucesso se a nota for da própria pessoa.
- Salvar uma edição exige conferir a versão no banco. No conflito, mantenha na tela o texto não salvo.
- Lembretes usam `America/Sao_Paulo`, nunca o fuso do aparelho.
- Um PR por linha do plano, com cerca de 400 linhas, fora lockfile e migração gerada.
- Faça uma pergunta por vez ao dono do projeto.

## Proibido

- Fazer push, abrir PR ou fazer merge sem pedido explícito.
- Pôr segredo no repositório ou em variável `VITE_*`, que fica visível no navegador.
- Nunca escreva chave, senha ou token em código, teste, log ou commit. Valores ficam só no `.env.local`, que não vai pro Git. No front, só a URL e a chave `sb_publishable`. A chave `sb_secret` nunca entra no repositório.
- Registrar em log textos de notas ou senhas.
- Adicionar serviço pago, LLM ou algo fora do escopo da spec.
- Trocar a chave VAPID: obriga todos a reativarem os avisos.
- Contrariar um ADR aceito sem um novo ADR aprovado.
