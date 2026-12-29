#!/usr/bin/env bash
# Stop: só deixa encerrar com "npm run check" passando. Exit 2 faz o Claude continuar.
set -uo pipefail

# stop_hook_active indica que o Claude já continuou por causa deste hook: libera, para não entrar em laço.
active=$(node -e '
  const input = JSON.parse(require("fs").readFileSync(0, "utf8"))
  process.stdout.write(String(input.stop_hook_active === true))
' 2>/dev/null) || {
  echo 'gate-on-stop.sh não conseguiu ler a entrada; o check não rodou.' >&2
  exit 1
}
[ "$active" = true ] && exit 0

cd "${CLAUDE_PROJECT_DIR:-$(dirname "${BASH_SOURCE[0]}")/../..}" || exit 1

if ! out=$(npm run check 2>&1); then
  {
    echo 'npm run check falhou. Corrija a causa abaixo e rode "npm run check" de novo antes de encerrar.'
    echo 'Se for só formatação, rode "npm run format". Se não der para corrigir, diga ao dono do projeto o que falta.'
    printf '%s\n' "$out" | tail -n 60
  } >&2
  exit 2
fi

exit 0
