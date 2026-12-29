#!/usr/bin/env bash
# PreToolUse em Bash: barra comandos perigosos. Exit 2 bloqueia e devolve o stderr ao Claude.
set -uo pipefail

block() {
  printf 'Bloqueado: %s\n' "$1" >&2
  exit 2
}

# Sem conseguir ler o comando, bloqueia em vez de deixar passar.
cmd=$(node -e '
  const input = JSON.parse(require("fs").readFileSync(0, "utf8"))
  if (typeof input.tool_input?.command !== "string") process.exit(1)
  process.stdout.write(input.tool_input.command)
' 2>/dev/null) || block 'guard-bash.sh não conseguiu ler o comando. Confira se o node está no PATH e se a entrada é um JSON válido.'

# Um comando por linha, sem aspas, sem quebras com "\" e sem redirecionamentos como 2>&1.
segments=$(printf '%s' "$cmd" |
  sed -e ':a' -e '/\\$/{N;s/\\\n/ /;ta' -e '}' |
  sed -E -e "s/[\"']//g" -e 's/[0-9]*>&[0-9-]+//g' |
  tr ';&|()`' '\n')

if grep -qE 'drizzle-kit[^[:space:]]*[[:space:]]+(-[^[:space:]]+[[:space:]]+([^-[:space:]][^[:space:]]*[[:space:]]+)?)*(push|drop)(:|[[:space:]]|$)' <<<"$segments"; then
  block 'drizzle-kit push e drop mudam o banco ou apagam migrações sem revisão. Gere uma migração com "npx drizzle-kit generate", revise o SQL e aplique com "npx drizzle-kit migrate".'
fi

# Força: --force, -f (também junto, como -uf) ou refspec com "+".
if grep -E '(^|[[:space:]/])git(\.exe)?[[:space:]]+(-[^[:space:]]+[[:space:]]+([^-[:space:]][^[:space:]]*[[:space:]]+)?)*push([[:space:]]|$)' <<<"$segments" |
  grep -qE '[[:space:]](--force|-[a-zA-Z]*f[a-zA-Z]*|\+[^[:space:]]+)([[:space:]]|$)'; then
  block 'git push --force pode apagar commits de outra pessoa no remoto. Use "git push --force-with-lease", e só se o dono do projeto pediu o push.'
fi

# Barra .env e .env.local; libera .env.example (sem segredos), process.env e import.meta.env.
if sed -E 's/\.env\.example([^[:alnum:]_.-]|$)/\1/g' <<<"$cmd" |
  grep -qE '(^|[^[:alnum:]_?])\.env([^[:alnum:]_]|$)'; then
  block 'o comando toca em .env, que guarda segredos. Consulte ou edite o .env.example para nomes de variáveis; se precisar do valor real, peça ao dono do projeto para mexer no .env.'
fi

exit 0
