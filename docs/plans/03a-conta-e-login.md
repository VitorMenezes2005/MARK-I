# 3a: criar conta, entrar e sair

## Contexto

O item 3 do plano junta conta, notas e mural, e não cabe em cerca de 400 linhas. Ele vira dois PRs:

- **3a (este):** criar conta, entrar e sair, com o Supabase local e no CI.
- **3b:** enviar uma nota e vê-la no mural, com a tabela de notas, RLS e teste de isolamento (CA-05, CA-06, CA-26, CA-27).

Hoje `src/App.tsx` só mostra o título, e não há Supabase no repositório.

## Critérios e testes

| Critério | O que entra | Teste que prova |
| --- | --- | --- |
| CA-01: conta criada, já entra | Cadastro com e-mail e senha, sem confirmação | Integração: `CA-01: cadastro cria a conta e já devolve a sessão`. Tela: `CA-01: depois do cadastro mostra o e-mail e o botão Sair` |
| CA-01: senha com menos de 8 | Erro no campo da senha | Tela: `CA-01: senha com 7 caracteres mostra erro no campo e não envia`; com 8, envia. Integração: `CA-01: o servidor recusa senha com 7 caracteres e não cria a conta` |
| CA-01: e-mail vazio ou inválido | Erro no campo do e-mail | Tela: `CA-01: e-mail inválido mostra erro no campo e não envia` |
| CA-01: e-mail que já tem conta | Erro no campo do e-mail | Integração: `CA-01: e-mail repetido é recusado e a senha original continua valendo`. Tela: `CA-01: e-mail já cadastrado mostra erro no campo` |
| CA-03, só a mensagem | Mesma mensagem para e-mail inexistente e senha errada | Integração: `CA-03: e-mail inexistente e senha errada devolvem o mesmo erro`. Tela: `CA-03: login recusado mostra a mensagem única` |

Entrar e sair não têm critério próprio na spec. Testes sem código de CA:

- Tela: login com sucesso mostra a área logada; Sair volta ao login; falha de conexão mostra aviso e mantém o que foi digitado.
- Integração: sair encerra a sessão neste aparelho, e outra sessão da mesma conta continua valendo.

**Fica fora:** botão e fluxo de redefinir senha (resto do CA-03 e CA-04, item 6); CA-26 e CA-27 (3b, pois aqui não há tabela); CA-28 (item 4); projeto Supabase na nuvem e publicação no Cloudflare.

## Decisões

- **Testes com Supabase local e no CI**, escolha do dono do projeto. Ficam em `npm run test:integration`, fora do `npm run check`: o hook de encerramento roda o `check`, que não pode depender do Docker.
- **Sair vale só para o aparelho atual** (o CA-28 fala em sair "em um aparelho"). O padrão do Supabase encerra todas as sessões, então a chamada é `signOut({ scope: 'local' })`, que também sai da tela sem conexão.
- **Mínimo de 8 caracteres na tela e no Supabase**, porque a tela pode ser contornada. No login não se valida tamanho: só a mensagem única.
- **E-mail da conta sempre visível na área logada**, como pede o ADR 0015.
- **Sem campo de confirmar senha**: o CA-01 pede só e-mail e senha.
- **Só a URL e a chave pública (`sb_publishable_...`)** ficam em `VITE_*`. A chave secreta não é usada nem nos testes.

## Arquivos

| Arquivo | Mudança | Linhas |
| --- | --- | --- |
| `supabase/config.jsonc` | Novo e enxuto: mínimo de 8, sem confirmação, serviços sem uso desligados | 20 |
| `supabase/.gitignore` | Novo: arquivos temporários do CLI | 3 |
| `.env.example` | Novo: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`, sem valores | 3 |
| `package.json` | `@supabase/supabase-js`, `supabase` (dev), scripts `db:start`, `db:stop` e `test:integration` | 5 |
| `vite.config.ts`, `tsconfig.node.json` | Tirar `*.integration.test.ts` do `npm test`; incluir a nova configuração | 3 |
| `vitest.integration.config.ts` | Novo: ambiente Node; URL e chave lidas de `supabase status` | 18 |
| `.github/workflows/ci.yml` | Job separado: sobe o Supabase e roda `test:integration` | 14 |
| `src/supabase.ts` | Novo: cria o cliente; erro claro se faltar variável | 10 |
| `src/AuthForm.tsx` | Novo: formulário único que alterna entre entrar e criar conta | 105 |
| `src/AuthForm.test.tsx` | Novo: testes de tela, com `./supabase` simulado | 75 |
| `src/App.tsx` | Acompanha a sessão: carregando, formulário ou área logada | 35 |
| `src/App.test.tsx` | Mantém o teste do título; soma sessão e Sair | 35 |
| `src/index.css` | Formulário no celular, erro e foco | 25 |
| `src/auth.integration.test.ts` | Novo: testes contra o Supabase real | 45 |
| `AGENTS.md`, `docs/plan.md` | Comandos novos e estado do Supabase; item 3 vira 3a e 3b | 10 |
| **Total** | Fora o lockfile e este plano (cerca de 90 linhas) | **cerca de 405** |

A estimativa está no limite. Se o código passar de 450 linhas, paro e proponho separar o Supabase local e o CI em um PR anterior.

## Ordem dos passos

1. **Plano:** dividir o item 3 em `docs/plan.md`.
2. **Supabase local:** instalar as dependências, criar `config.jsonc`, scripts e configuração de integração. Confirmar que `npm run db:start` sobe nesta máquina, que tem cerca de 6 GB de memória. Se não subir, a integração roda só no CI, e eu aviso.
3. **Integração:** escrever `auth.integration.test.ts`, com um e-mail aleatório por teste. Ele testa sobretudo a configuração: vê-lo falhar com o mínimo padrão do Supabase antes de fixar 8.
4. **Conferir os erros reais** do Supabase: e-mail repetido, senha curta e senha muito longa. A documentação lida não informa o tamanho máximo da senha.
5. **Formulário:** testes de tela, vê-los falhar e então `AuthForm.tsx`. Campos com rótulo, erro ligado ao campo (`aria-describedby`), `autocomplete` correto e botão travado durante o envio. Código de erro desconhecido vira aviso geral, sem registrar a senha.
6. **Sessão:** testes do `App`, vê-los falhar e então `onAuthStateChange`, e-mail visível e Sair.
7. **Estilo, CI e `AGENTS.md`.**
8. **Verificação**, abaixo.

## Verificação

- `npm run check` e `npm run build` passam sem Docker.
- `npm run db:start` e `npm run test:integration` passam aqui, ou só no CI se a memória não bastar. O CI só confirma depois do push, que depende do seu pedido.
- À mão, com `npm run dev` em largura de celular: criar conta, recarregar e continuar logado, sair, entrar de novo, errar a senha e tentar sem conexão. Antes, o dono copia `.env.example` para `.env.local` e preenche com os valores de `supabase status`; o hook do projeto impede o Claude de mexer nesse arquivo pelo Bash.
- Revisar o diff: nenhuma chave secreta, nenhum log de senha.

## Pendente para depois

Nenhuma linha de `docs/plan.md` cobre criar o projeto na nuvem e publicar o site. O item 4 precisa disso para testar os avisos em aparelhos reais. Lá, o mínimo de 8 e o cadastro sem confirmação terão de ser configurados de novo, porque `config.jsonc` vale para o ambiente local até ser aplicado ao projeto.
