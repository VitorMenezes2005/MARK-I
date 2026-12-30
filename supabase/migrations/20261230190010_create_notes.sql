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
