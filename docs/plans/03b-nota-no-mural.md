# 3b: enviar uma nota e vê-la no mural

## Contexto

O 3a entregou conta, login e sessão. A área logada mostra só o e-mail e o botão Sair, e o banco ainda não tem tabelas do projeto. Este PR cria a tabela de notas, com RLS, e o mural (CA-05, CA-06, CA-26 e CA-27).

## Migração

Arquivo `supabase/migrations/<data>_create_notes.sql`, escrito à mão. SQL aprovado pelo dono do projeto em 30/12/2026.

```sql
create table public.notes (
  -- Gerado na tela (ADR 0009), por isso sem valor padrão.
  id uuid primary key,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  body text not null
    constraint notes_body_length check (char_length(body) between 1 and 5000)
    constraint notes_body_not_blank check (body ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);

create index notes_mural_idx
  on public.notes (user_id, created_at desc, id desc);

alter table public.notes enable row level security;

-- Parte do zero e libera só o que esta fatia usa. Sem login, nada.
revoke all on table public.notes from anon, authenticated;
grant select on table public.notes to authenticated;
-- created_at fica de fora: a tela não escolhe a data da nota.
grant insert (id, user_id, body) on table public.notes to authenticated;

create policy "dono lê as próprias notas"
  on public.notes for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "dono cria nota em seu nome"
  on public.notes for insert to authenticated
  with check ((select auth.uid()) = user_id);
```

- **Duas políticas, uma por operação usada:** ler e criar. Editar e apagar ficam sem política e sem permissão, portanto fechados para todos, inclusive o dono, até o item 7.
- **`user_id` vem da sessão.** A tela não o envia. A coluna continua liberada no `insert` para que a política de RLS, e não a falta de permissão, recuse a nota em nome de outra pessoa.
- **Chave composta com `user_id`:** `notes` só aponta para `auth.users`, então não há o que compor. Quem apontar para `notes` (lembrete, item 4) usará `(note_id, user_id)`, e essa migração criará o `unique (id, user_id)` necessário.
- **Sem coluna de versão nem de categoria.** Entram nos itens 7 e 8.

## Critérios e testes

Integração em `src/notes.integration.test.ts`; tela em `src/Mural.test.tsx`.

| Critério | Teste que prova |
| --- | --- |
| CA-05: vira o primeiro cartão | Tela: `CA-05: a nota enviada vira o primeiro cartão e o campo é limpo`. Integração: `CA-05: a nota mais nova vem primeiro`, com a mesma consulta da tela |
| CA-05: de 1 a 5.000 | Integração: `CA-05: aceita 1 e 5.000 caracteres`, incluindo 5.000 emojis. Tela: `CA-05: 5.000 caracteres são enviados` |
| CA-06: rejeitado com mensagem no campo, sem apagar | Tela: `CA-06: texto vazio, só com espaços ou com 5.001 caracteres mostra erro no campo, mantém o texto e não envia` (um caso para cada) |
| CA-06: a tela pode ser contornada | Integração: `CA-06: o banco recusa texto vazio, só com espaços e com 5.001 caracteres` |
| CA-26: B não lê | Integração: `CA-26: B não lê a nota de A`, na lista e buscando pelo id |
| CA-26: B não edita | Integração: `CA-26: B não edita a nota de A` |
| CA-26: B não apaga | Integração: `CA-26: B não apaga a nota de A` |
| CA-26: B não cria em nome de A | Integração: `CA-26: B não cria nota em nome de A`, conferindo que o erro é o da política de RLS |
| CA-27: sem login, nada é lido | Integração: `CA-27: sem login, nenhuma nota é lida` |
| CA-27: sem login, nada é alterado | Integração: `CA-27: sem login, não cria, não edita e não apaga nota` |

Nos testes de ataque, A cria a nota antes e a relê no fim: ela precisa existir e estar igual. Assim, um banco vazio não faz o teste passar, e um erro do cliente não basta como prova.

**Limite desta prova:** B não edita nem apaga porque ninguém pode. O item 7 abrirá essas operações ao dono, e só então estes mesmos testes passarão a exercitar políticas de RLS de edição e exclusão.

Testes sem código de CA, na tela: falha ao enviar mostra aviso e mantém o texto; falha ao carregar mostra aviso e "Tentar de novo", nunca o mural vazio.

## Decisões

- **O `id` nasce na tela e se mantém até a confirmação** (ADR 0009). Reenviar não duplica. Tratar "já existe" como sucesso é do item 7: até lá, se a resposta se perder, o reenvio mostra erro, e a nota aparece ao recarregar.
- **Um emoji simples conta como 1 caractere.** O Postgres conta assim, mas o `length` do JavaScript conta 2. A tela usa `[...texto].length` para dar o mesmo resultado.
- **Sem `maxLength` no campo**, porque ele cortaria um texto colado sem avisar. O CA-06 pede mensagem e texto intacto.
- **O formulário não espera o mural carregar.** As notas enviadas ficam em uma lista própria, à frente das carregadas e sem repetir `id`.
- **Texto mostrado como texto**, com as quebras de linha e nunca como HTML.
- **Nenhum log** com o texto da nota nem com o erro do banco, que pode trazer a linha recusada.

## Perguntas em aberto

A spec não responde. Cada uma tem uma recomendação, e será feita ao dono uma por vez, antes do código da tela. Nenhuma muda o SQL.

1. **Nota longa no cartão:** respondida pelo dono em 30/12/2026: a nota aparece inteira.
2. **Espaços e linhas vazias nas pontas:** respondida pelo dono em 30/12/2026: guardar como digitado e contar tudo no limite.
3. **Mais de 1.000 notas:** o Supabase devolve no máximo 1.000 linhas por consulta, por padrão. Respondida pelo dono em 30/12/2026: mostrar as 1.000 mais novas, com um aviso quando esse número for atingido, e deixar a paginação para depois.

## Arquivos

| Arquivo | Mudança | Linhas |
| --- | --- | --- |
| `supabase/migrations/<data>_create_notes.sql` | Novo: tabela, índice, permissões e RLS | 35 |
| `src/notes.integration.test.ts` | Novo: duas contas e um cliente sem login | 110 |
| `src/Mural.tsx` | Novo: formulário e lista de cartões | 100 |
| `src/Mural.test.tsx` | Novo: testes de tela, com `./supabase` simulado | 100 |
| `src/App.tsx` | Mostra o mural na área logada, um por conta | 5 |
| `src/App.test.tsx` | Simula o mural e confere que ele só aparece com sessão | 8 |
| `src/index.css` | Campo de texto e cartões, no celular | 20 |
| **Total** | Fora este plano | **cerca de 380** |

O CI não muda: o `db:start` aplica as migrações ao criar o banco. O código passou de 450 linhas (cerca de 510), e o dono decidiu em 30/12/2026 manter um PR só.

## Ordem dos passos

1. **Aprovação do SQL** pelo dono do projeto. Nada é aplicado antes.
2. **Perguntas em aberto**, uma por vez.
3. **Testes de integração:** escrever e vê-los falhar, sem a tabela.
4. **Migração:** criar com `npx supabase migration new create_notes`, colar o SQL aprovado e aplicar no banco local com `npx supabase migration up`. Exige Docker.
5. **Provar que os testes pegam o erro:** só no banco local, abrir temporariamente as regras de `notes`, ver os seis testes de CA-26 e CA-27 falharem, restaurar e conferir que políticas e permissões ficaram iguais. Sem `db reset`, que apagaria as contas locais.
6. **Tela:** testes do mural, vê-los falhar e então `Mural.tsx`. Depois `App.tsx` e o estilo.
7. **Verificação**, abaixo.

## Verificação

- `npm run check` e `npm run build` passam.
- `npm run test:integration` passa, incluindo os testes do 3a.
- `npx supabase db advisors` não aponta problema de segurança em `notes`.
- À mão, com `npm run dev` em largura de celular: enviar, recarregar e ver a nota, testar os três textos inválidos, enviar sem conexão, sair e entrar com outra conta e não ver a nota. Exige o `.env.local`, preenchido pelo dono.
- Revisar o diff: nenhum segredo e nenhum texto de nota em log.

## Fica de fora

- Editar e apagar notas, com as políticas dessas operações; reenvio reconhecido como sucesso; conflito de versão (CA-07, CA-08 e CA-09, item 7).
- Lembretes e aparelhos (itens 4 e 5) e categorias (item 8). O CA-26 fica provado aqui só para notas; cada tabela nova traz os próprios testes.
- Paginação, data no cartão, atualização em tempo real entre aparelhos e tela de detalhe da nota.
- Projeto na nuvem: a migração só vale para o banco local e o do CI.
