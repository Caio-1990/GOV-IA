# Gov IA

Plataforma de assistentes de inteligência artificial voltada ao setor público e demais clientes.

## Stack

- React + TypeScript + Vite
- Tailwind CSS
- Supabase (Auth, Banco de dados)
- n8n (automação e integração com APIs de IA: OpenAI, Anthropic, Google)

## Documentação

| Documento | Descrição |
|-----------|-----------|
| [docs/admin-user-creation.md](docs/admin-user-creation.md) | Cadastro de usuários por convite |
| [docs/rls-readme.md](docs/rls-readme.md) | Políticas RLS (schema public) |
| [docs/seguranca-supabase.md](docs/seguranca-supabase.md) | Política de senha e sessão |
| [docs/protecao-webhook-n8n.md](docs/protecao-webhook-n8n.md) | Segurança do webhook n8n |
| [docs/deploy-producao.md](docs/deploy-producao.md) | Checklist de deploy |
| [docs/proximos-passos-ux.md](docs/proximos-passos-ux.md) | Ideias para funcionalidades e UX |

## Scripts SQL

- `sql/rls-gov_ai.sql` — RLS para o schema gov_ai
- `sql/rls-consentimentos-lgpd.sql` — RLS para consentimentos
- `sql/create-get_my_vw_consumo_usuarios-function.sql` — Função para consumo do usuário

## Configuração

1. Copie `.env.example` para `.env` e preencha as variáveis.
2. Execute os scripts SQL no Supabase.
3. Configure o n8n conforme `docs/protecao-webhook-n8n.md`.
