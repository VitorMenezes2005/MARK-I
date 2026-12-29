---
name: implementar
description: Implementa um item de docs/plan.md, do teste ao PR. Uso - /implementar <número do item>
argument-hint: <número do item do plano>
disable-model-invocation: true
---

Implemente este item do plano: $ARGUMENTS

Chamar esta skill autoriza o push da branch criada aqui e a abertura de um PR. Não autoriza merge, push na `main` nem push forçado.

## 1. Ler o item

- Ache o item em `docs/plan.md`. Se o argumento estiver vazio ou não corresponder a uma única linha, pergunte qual é e pare.
- Leia em `docs/spec.md` cada CA citado no item, os requisitos não funcionais e o "Fora do escopo". Leia os ADRs aceitos sobre o assunto em `docs/adr/`.
- Se faltar uma decisão, uma conta ou uma configuração externa, ou se o item depender de outro ainda não entregue, pare e faça uma pergunta só.
- Antes de seguir, diga em poucas linhas o que entra, o que fica de fora e qual teste cobre cada CA. Se passar de cerca de 400 linhas, proponha uma divisão e espere a resposta.

## 2. Criar a branch

- Rode `git status --short`. Se houver mudanças não commitadas, pergunte o que fazer com elas; não as descarte nem as inclua.
- Rode `git fetch origin` e `git switch --no-track -c <tipo>/<numero>-<resumo> origin/main`, por exemplo `feat/7-editar-notas`. O tipo é `feat`, `fix`, `chore` ou `docs`.

## 3. Escrever o teste primeiro

- Escreva ao menos um teste por CA do item, ao lado do arquivo testado, com o código do CA no nome: `test('CA-06: rejeita texto vazio', ...)`.
- Tabela nova exige também o teste de isolamento entre dois usuários.
- Rode `npm test -- <arquivo de teste>` e confirme que falha porque o comportamento ainda não existe, não por erro de sintaxe ou de configuração.
- Se o item não tiver comportamento testável, como documentação ou configuração, diga isso e como vai verificá-lo.

## 4. Implementar

- Escreva o mínimo para os testes passarem, seguindo as regras do `AGENTS.md`.
- Não enfraqueça, pule nem apague um teste para ele passar. Se o teste estiver errado, explique o motivo antes de mudá-lo.

## 5. Rodar o check até passar

- Rode `npm run check`. Se falhar, corrija a causa e rode de novo. Para formatação, use `npm run format`.
- Se o mesmo erro continuar após três tentativas, pare e mostre o erro e o que já tentou.
- Rode também `npm run build`.

## 6. Abrir o PR

- Revise `git diff` e `git status --short`: nada fora do item, nenhum segredo, tamanho dentro do limite.
- Adicione os arquivos pelo nome, faça commits no padrão `tipo: resumo` em português e rode `git push -u origin <branch>`.
- Abra o PR para a `main` com `gh pr create`. Se o `gh` não estiver instalado ou autenticado, entregue o link `https://github.com/VitorMenezes2005/MARK-I/compare/main...<branch>?expand=1` com título e descrição prontos, e diga que o PR ainda não foi aberto.
- Na descrição: item do plano, o que mudou, tabela de CA e teste, resultado do `check` e o que não foi verificado.
- Termine com o link do PR. Não faça merge.

## Comandos npm

Use só os scripts do `package.json`: `dev`, `build`, `preview`, `lint`, `test`, `format`, `format:check` e `check`. Se o item precisar de outro, como o de migração, crie o script no mesmo PR e avise. Dependência nova também precisa ser citada na descrição.
