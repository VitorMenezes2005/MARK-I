# ADR 0008: MVP sem LLM
Status: aceito

## Contexto
Chegamos a planejar um botão que enviava a nota a um LLM para sugerir ideias, mas toda nota é privada e o custo deve ser zero (Usuário, não funcionais e fora do escopo).

## Opções
1. Não usar LLM no MVP.
2. Usar o Gemini gratuito.
3. Usar um LLM pago.

## Decisão
Opção 1. O dono do projeto retirou o recurso do escopo. As alternativas também tinham conflitos: o Gemini gratuito permite que revisores leiam o conteúdo, e um LLM pago quebra o custo zero.

## Consequências
- Ganho: nenhuma nota é enviada a um LLM, e saem o consentimento, o bloqueio por região e o limite de idade.
- Custo: o produto não sugere ideias a partir das notas. Mitigação: se o recurso voltar, avaliar privacidade e custo em um novo ADR.
