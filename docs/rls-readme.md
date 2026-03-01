# RLS policies — aplicação e testes (etapa 1)

Este documento explica como aplicar e testar o script sql/rls-policies.sql no Supabase.

Resumo
- O script cria políticas RLS que:
  - Garantem que usuários só possam acessar seus próprios perfis, conversas e mensagens.
  - Permitem inserções de logs de auditoria apenas quando o registro pertence ao próprio usuário (serviços confiáveis usam service_role).
  - Restringem leitura de logs de auditoria apenas a administradores (perfil = 'admin').
- Serviços confiáveis (ex.: n8n) devem usar a service_role key do Supabase guardada em ambiente seguro — o service_role bypassa RLS e é o mecanismo recomendado para ações administrativas e gravações com maior privilégio.

Como aplicar
1. Abra o painel do seu projeto Supabase.
2. Vá em "SQL Editor".
3. Cole o conteúdo de `sql/rls-policies.sql` (ou faça upload) e execute.
4. Verifique se não há erros. Caso haja, revise nomes de tabelas/colunas (os nomes assumidos no script: perfis, conversas, mensagens, logs_auditoria).

Testes básicos (exemplos com REST API do Supabase)
- Obtenha um access_token JWT de um usuário (por login normal via Supabase Auth).
- Com o token do usuário, teste uma operação permitida (inserir uma conversa como owner):

curl -X POST "https://<PROJECT>.supabase.co/rest/v1/conversas" \
  -H "apikey: <ANON_KEY>" \
  -H "Authorization: Bearer <USER_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"user_id":"<USER_UUID>", "assistente_id":"<ASSISTANT_UUID>", "titulo":"teste"}'

Espera-se: sucesso somente se user_id === UID do token.

- Tentar ler conversas de outro usuário (deve falhar / 403):

curl "https://<PROJECT>.supabase.co/rest/v1/conversas?id=eq.<OTHER_CONVERSATION_ID>" \
  -H "apikey: <ANON_KEY>" \
  -H "Authorization: Bearer <USER_ACCESS_TOKEN>"

Espera-se: 403 ou resultado vazio, a menos que o usuário seja admin.

- Inserir log_auditoria como usuário (válido apenas para registros com user_id = auth.uid()):

curl -X POST "https://<PROJECT>.supabase.co/rest/v1/logs_auditoria" \
  -H "apikey: <ANON_KEY>" \
  -H "Authorization: Bearer <USER_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"user_id":"<USER_UUID>", "acao":"login", "user_agent":"curl-test", "detalhes":"teste"}'

Espera-se: sucesso somente se user_id for o mesmo do token.

- Ler logs_auditoria (deve falhar para usuário comum; succeed com service_role ou token de admin):
  - Com service_role key (server-side), o request S/R deve retornar linhas.
  - Com token de usuário comum, 403 esperado.

Boas práticas pós-aplicação
- Não deixe service_role keys no cliente; mantenha-as apenas em n8n/servidores confiáveis.
- Se precisar gravar detalhes sensíveis nas auditorias, prefira:
  - criptografar o campo `detalhes` no servidor (n8n/backend) antes do INSERT, ou
  - gravar apenas um resumo/hach ou metadados (pseudonimização).
- Teste as políticas em um ambiente de staging antes de promover para produção.

Se algo no seu esquema tiver Nomes diferentes
- Ajuste os nomes das tabelas/colunas no script antes de aplicar (ex.: se `mensagens.conversa_id` se chama `conversaId`, substitua).
- Se quiser, eu posso adaptar o script automaticamente — me informe nomes exatos das colunas/tabelas caso sejam diferentes do assumido.

Próximo passo sugerido após aplicar e testar
- Proteger o webhook n8n (validação JWT e uso de service_role na credencial do n8n) e mover inserts administrativos para n8n — posso gerar o guia e o payload do n8n na próxima etapa quando você confirmar que esse script foi aplicado com sucesso.