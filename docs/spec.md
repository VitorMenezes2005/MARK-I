# MARK I: spec do MVP

## Problema
Pessoas esquecem ideias e informações importantes porque não as registram ou
não voltam ao registro. Queremos guardar notas em um mural visual e lembrar a
pessoa na hora escolhida.

## Usuário
Dono da conta, principalmente no celular. Qualquer pessoa com e-mail cadastrado
pode usar, sem restrição de idade. Não há visitante anônimo: toda nota é privada.

## Critérios de aceite

### Conta
- **CA-01** Dado um e-mail sem conta, senha com no mínimo 8 caracteres,
  quando a pessoa se cadastra, então uma conta é criada e ela já entra, sem
  confirmar o e-mail. Faltando um item, nada é criado e o campo mostra o erro.
- **CA-03** E-mail inexistente e senha errada mostram a mesma mensagem no login
  e um botão para redefinição de senha.
- **CA-04** O link de redefinição enviado por e-mail troca a senha uma única vez.
  Depois da troca, a senha antiga não permite entrar.

### Notas e mural
- **CA-05** Dado um usuário logado, quando envia um texto de 1 a 5.000
  caracteres, então a nota vira o primeiro cartão do mural.
- **CA-06** Texto vazio, só com espaços ou acima do limite é rejeitado com
  mensagem no campo, sem apagar o que foi digitado.
- **CA-07** Se a conexão falhar, a tela informa e mantém o texto. Reenviar o
  mesmo formulário não cria uma segunda nota.
- **CA-08** O dono pode editar e apagar a nota. Apagar remove também o lembrete
  dela.
- **CA-09** Se dois aparelhos editam a mesma nota, o segundo a salvar recebe
  aviso de conflito e não sobrescreve o primeiro.

### Categorias
- **CA-10** Cada nota tem no máximo uma categoria, opcional e criada pelo dono.
- **CA-11** Filtrar por uma categoria mostra somente as notas dela.

### Lembretes
Todos os horários seguem o horário de Brasília. Cada nota tem no máximo um
lembrete, de um dos dois tipos abaixo.

- **CA-12** O lembrete é opcional: uma nota só gera notificação se o dono o ativar
  nela. No tipo "data marcada", o dono escolhe dia e hora e recebe um aviso.
  Momento no passado é rejeitado com mensagem.
- **CA-13** No tipo "repetição no dia", o dono escolhe um dia e um intervalo em
  horas inteiras, a partir de 1. Os avisos começam no horário em que a nota foi
  registrada, saem só naquele dia e só das 06:00 às 23:00. Exemplo: nota
  registrada às 14:37, a cada 2 horas, avisa às 14:37, 16:37, 18:37, 20:37 e
  22:37. Se o dia for hoje, valem só os horários que ainda não passaram. Se
  nenhum aviso couber no dia, o lembrete é rejeitado com mensagem.
- **CA-14** Com o serviço ativo, a primeira tentativa de envio de cada lembrete
  aos aparelhos ativados do dono ocorre no máximo 2 minutos depois do horário
  previsto.
- **CA-15** Execuções concorrentes não processam a mesma ocorrência duas vezes.
  Um envio aceito pelo serviço de push e registrado não é repetido.
- **CA-16** Falha temporária é tentada até 3 vezes no total, com cerca de
  1 minuto entre as tentativas. Resposta 404 ou 410 remove o aparelho, sem nova
  tentativa.
- **CA-17** Se o serviço parar e perder ocorrências, ao voltar envia um aviso por
  nota e segue a agenda.
- **CA-18** Tocar na notificação abre a nota correspondente.
- **CA-19** Com permissão negada, a tela mostra "avisos desativados neste
  aparelho". No iPhone fora da tela de início, mostra como adicionar o site.

### Permissão
- **CA-26** Um usuário nunca lê, edita ou apaga nota, categoria, lembrete ou
  aparelho de outro usuário, nem os associa aos próprios dados.
- **CA-27** Sem sessão válida, nenhum dado de usuário é retornado ou alterado.
- **CA-28** Depois que o dono sai da conta em um aparelho, ele não recebe mais
  notificações dessa conta.

## Não funcionais
- Até 100 usuários, com custo mensal zero em planos gratuitos. Única exceção
  aceita: um domínio, se o envio de e-mail exigir.
- TypeScript, com a tela no Cloudflare Pages.
- Push no iPhone requer iOS 16.4 ou superior.
- Chaves secretas não aparecem no repositório nem no navegador. Textos de notas
  e senhas não aparecem nos registros do servidor.
- Backup por exportação manual semanal.

## Fora do escopo
Imagens, áudio, arquivos, prévia de links, compartilhamento, busca, quadro
livre, uso sem internet, lembrete por e-mail, repetição por mais de um dia, classificação
automática, qualquer uso de LLM, login social, confirmação de e-mail no cadastro,
aplicativo em loja.
