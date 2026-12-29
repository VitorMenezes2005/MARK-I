# Plano do MVP: um PR por linha

1. Spec, ADRs e plano
2. Repositório: AGENTS.md, build, testes e CI
3. Conta e primeira nota, em dois PRs:
   - 3a. Criar conta, entrar e sair (CA-01)
   - 3b. Enviar uma nota e vê-la no mural, sem acesso às notas de outra pessoa (CA-05, CA-06, CA-26, CA-27)
4. Ativar avisos e receber um lembrete de data marcada que abre a nota (CA-12, CA-14, CA-18, CA-19, CA-28)
5. Lembrete que repete no dia, tenta de novo, não duplica e retoma após uma parada (CA-13, CA-15, CA-16, CA-17)
6. Recuperar a senha por e-mail (CA-03, CA-04)
7. Editar e apagar notas, reenviar sem duplicar e avisar conflito (CA-07, CA-08, CA-09)
8. Categorias e filtro no mural (CA-10, CA-11)
9. Alerta por e-mail ao dono do projeto quando o envio de lembretes parar, disparado de fora do Supabase (ferramenta e prazo do aviso: definir em ADR e critério antes deste PR)

Limite por PR: cerca de 400 linhas alteradas, fora migração gerada e lockfile.
