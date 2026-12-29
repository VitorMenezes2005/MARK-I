#!/usr/bin/env bash
# PostToolUse em Edit|Write: formata e checa só o arquivo .ts/.tsx que mudou.
# A edição já aconteceu; exit 2 devolve o stderr ao Claude para ele corrigir.
set -uo pipefail

fail() {
  printf '%s\n' "$1" >&2
  exit 2
}

cd "${CLAUDE_PROJECT_DIR:-$(dirname "${BASH_SOURCE[0]}")/../..}" || exit 1

# Caminho relativo ao projeto; vazio se o arquivo estiver fora dele.
file=$(node -e '
  const path = require("path")
  const input = JSON.parse(require("fs").readFileSync(0, "utf8"))
  const rel = path.relative(process.cwd(), path.resolve(input.tool_input.file_path))
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) process.stdout.write(rel.replaceAll("\\", "/"))
' 2>/dev/null) || fail 'format-and-lint.sh não conseguiu ler o arquivo editado. Rode "npm run format" e "npm run lint" à mão.'

case "$file" in
  *.ts | *.tsx) ;;
  *) exit 0 ;;
esac
[ -f "$file" ] || exit 0

if [ ! -f node_modules/.bin/prettier ] || [ ! -f node_modules/.bin/oxlint ]; then
  fail 'Prettier ou oxlint não estão instalados. Rode "npm ci" e depois "npm run format" e "npm run lint".'
fi

if ! out=$(node_modules/.bin/prettier --write -- "$file" 2>&1); then
  fail "O Prettier não conseguiu formatar $file. Corrija o erro de sintaxe abaixo e salve de novo:
$out"
fi

if ! out=$(node_modules/.bin/oxlint "$file" 2>&1); then
  fail "O oxlint achou erros em $file. Corrija o código abaixo, sem desligar a regra:
$out"
fi

exit 0
