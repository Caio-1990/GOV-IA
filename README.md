# Gov IA

Plataforma web de assistentes de IA voltada ao setor público (e demais clientes), com autenticação, controle de acesso e registro de consentimento (LGPD). A aplicação é um frontend **React + Vite** que usa **Supabase** (Auth + Postgres) e chama **webhooks do n8n** para orquestrar integrações com modelos (OpenAI/Anthropic/Google etc).

## Stack

- **Frontend**: React 19, TypeScript, Vite
- **UI**: Tailwind CSS + componentes Radix (shadcn/ui)
- **Dados e Auth**: Supabase (`schema gov_ai`)
- **Automação/IA**: n8n (webhooks para chat, documentos e chamados)

## Requisitos

- Node.js (recomendado: LTS)
- npm (ou pnpm/yarn, se preferir)
- Um projeto Supabase configurado (Auth + Postgres)
- Um workflow n8n (ou equivalente) exposto via webhook

## Como rodar localmente

1. Instale as dependências:

```bash
npm install
```

2. Crie o arquivo `.env` a partir do modelo:

```bash
copy .env.example .env
```

3. Preencha as variáveis em `.env` (ver seção “Variáveis de ambiente”).
4. Rode o app:

```bash
npm run dev
```

- O servidor do Vite sobe por padrão em **`http://localhost:8080`**.

## Variáveis de ambiente (Vite)

Estas chaves são lidas pelo frontend via `import.meta.env`:

| Variável | Obrigatória | Descrição |
|---|---:|---|
| `VITE_SUPABASE_URL` | sim | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | sim | Chave pública (anon) do Supabase |
| `VITE_N8N_WEBHOOK_URL` | depende | Webhook n8n para chat (mensagens sem anexos) |
| `VITE_N8N_DOCUMENT_URL` | depende | Webhook n8n para chat com documentos/anexos |
| `VITE_N8N_CHAMADOS_WEBHOOK_URL` | não | Webhook n8n para notificar chamados (e-mail/WhatsApp etc) |
| `VITE_N8N_WEBHOOK_SECRET` | não | Segredo opcional enviado no header `X-Webhook-Secret` |

Observações:
- **Nunca** coloque `SUPABASE_SERVICE_ROLE_KEY` no frontend. Ela deve ficar apenas em n8n/backend.
- Se `VITE_SUPABASE_ANON_KEY` estiver ausente, a home exibirá uma tela de “Configuração Necessária”.

## Estrutura do app (alto nível)

- **Rotas principais** (React Router):
  - `/` (index / redirect)
  - `/login`
  - `/assistentes`
  - `/chat/:assistantId`
  - `/dashboard`
  - `/admin`
  - `/configuracoes`
  - `/suporte`
  - `/interno/chamados` (fluxo interno de suporte)
  - `/alterar-senha`, `/redefinir-senha`
  - `/politica-privacidade`, `/termos-de-uso`, `/privacidade`

- **Integração com IA (n8n)**:
  - Chat “normal” usa `VITE_N8N_WEBHOOK_URL`
  - Chat com anexos usa `VITE_N8N_DOCUMENT_URL`
  - Chamados (suporte) pode disparar `VITE_N8N_CHAMADOS_WEBHOOK_URL`

## Scripts

Os scripts disponíveis estão em `package.json`:

- `npm run dev`: inicia ambiente de desenvolvimento
- `npm run build`: build de produção
- `npm run build:dev`: build usando `--mode development`
- `npm run preview`: preview local do build
- `npm run lint`: ESLint

## Banco de dados (Supabase) e SQL

O cliente Supabase usa o schema **`gov_ai`** por padrão.

Scripts relevantes em `sql/`:
- `sql/rls-gov_ai.sql` — RLS para o schema `gov_ai`
- `sql/rls-consentimentos-lgpd.sql` — RLS para consentimentos
- `sql/rls-policies.sql` — políticas adicionais
- `sql/create-get_my_vw_consumo_usuarios-function.sql` — função para consumo do usuário
- `sql/create-chamados.sql` — estrutura de chamados (suporte)

## Documentação

| Documento | Descrição |
|---|---|
| `docs/admin-user-creation.md` | Cadastro/criação de usuários (via Admin / service role no backend) |
| `docs/rls-readme.md` | Políticas RLS (schema `public`) |
| `docs/seguranca-supabase.md` | Política de senha e sessão (Supabase Auth) |
| `docs/protecao-webhook-n8n.md` | Segurança do webhook n8n (segredo, hardening) |
| `docs/GUIA-WEBHOOK-PASSO-A-PASSO.md` | Guia prático para configurar webhooks |
| `docs/deploy-producao.md` | Checklist de deploy/produção |
| `docs/DEPLOY-PASSO-A-PASSO.md` | Guia de deploy passo a passo |
| `docs/seguranca-orgao-publico.md` | Checklist de segurança para órgão público |
| `docs/n8n-fluxo-chamados.md` | Fluxo do n8n para chamados |
| `docs/proximos-passos-ux.md` | Ideias de roadmap (funcionalidades e UX) |

## Segurança e conformidade

- **LGPD**: há rotas e fluxo de consentimento; ver “Deploy e produção” e “Segurança (órgão público)”.
- **RLS**: mantenha RLS ativa e validada antes de publicar.
- **Webhooks**: recomentado configurar `VITE_N8N_WEBHOOK_SECRET` + validação no n8n.

