# Proteção do webhook n8n — Gov IA

O Gov IA envia mensagens para o n8n via webhook. Este guia descreve como aumentar a segurança.

> **Guia passo a passo (mais didático):** use [GUIA-WEBHOOK-PASSO-A-PASSO.md](./GUIA-WEBHOOK-PASSO-A-PASSO.md) se preferir um tutorial simples, em ordem.
> **Fluxo de Chamados (e-mail + WhatsApp):** use [n8n-fluxo-chamados.md](./n8n-fluxo-chamados.md) para configurar o workflow de notificação de chamados.

---

## 1. Situação atual

O frontend (`Chat.tsx`) chama diretamente a URL do webhook n8n com:

- `conversa_id`, `assistente_id`, `user_id`, `mensagem`, `modelo`
- Headers: `Content-Type: application/json`

A URL vem de `VITE_N8N_WEBHOOK_URL` e é exposta no bundle do frontend.

---

## 2. Boas práticas

### 2.1 URL do webhook

- **Não commit a URL** no repositório. Use `.env` e `.env.example` (sem valores reais).
- O n8n gera URLs longas e aleatórias — isso já dificulta acesso indevido.
- Em produção, use HTTPS.

### 2.2 Validação no n8n

1. **Header de autenticação**  
   Configure o webhook do n8n para exigir um header (ex.: `X-Webhook-Secret`). No workflow:
   - No node Webhook: em "Authentication" → "Header Auth"
   - Defina nome e valor do header (ex.: `X-Webhook-Secret: seu_token_seguro`)

2. **No frontend**  
   Envie o header a partir de `VITE_N8N_WEBHOOK_SECRET`.  
   **Atenção:** variáveis `VITE_*` são expostas no cliente, portanto esse valor não é um segredo real. Ajuda a filtrar requisições sem header, mas não protege contra quem inspecionar o código.

3. **Validação de payload**  
   No n8n, confira:
   - Presença de `user_id`, `conversa_id`, `assistente_id`
   - Formato esperado (strings, UUIDs, etc.)

---

## 3. Opção mais segura: proxy com Supabase Edge Function

Para maior segurança, faça o fluxo passar por um backend:

1. Frontend chama Edge Function com JWT do Supabase.
2. Edge Function valida o token e repassa a requisição ao n8n com segredo em header.
3. O segredo nunca vai para o frontend.

Fluxo: `Frontend → Edge Function (valida JWT) → n8n (valida header)`

---

## 4. Configuração passo a passo (n8n)

### 4.1 Gerar o token

No terminal (ou use um gerador online):

```
openssl rand -hex 32
```

Ou gere uma string longa e aleatória. Exemplo: `a1b2c3d4e5f6...` (64 caracteres hex).

### 4.2 Configurar no app (.env)

Adicione ao seu `.env`:

```
VITE_N8N_WEBHOOK_SECRET=seu_token_gerado_aqui
```

Use o **mesmo valor** nos dois lados (app e n8n).

### 4.3 Configurar no n8n

Para **cada** workflow que usa webhook (Chat e Documentos):

1. Abra o workflow no n8n.
2. Clique no node **Webhook**.
3. Em **Authentication**, selecione **Header Auth**.
4. Configure:
   - **Name:** `X-Webhook-Secret`
   - **Value:** o mesmo token do `.env`
5. Salve e ative o workflow.

### 4.4 Comportamento

- Se `VITE_N8N_WEBHOOK_SECRET` **não estiver** definido: o app não envia o header; o webhook funciona como antes (sem proteção).
- Se estiver definido: o app envia o header; o n8n deve estar configurado com Header Auth para aceitar as requisições.

---

## 5. service_role

O n8n provavelmente usa `service_role` para inserir em tabelas do Supabase. Esse valor:

- **Não deve** estar no frontend.
- Deve ficar apenas nas variáveis de ambiente do n8n.
- Nunca ser commitado no repositório.

---

## 6. Checklist

1. [ ] URL do webhook em `.env`, fora do versionamento
2. [ ] Webhook n8n com Header Auth configurado
3. [ ] Validação de payload no workflow n8n
4. [ ] `service_role` somente no ambiente do n8n
5. [ ] (Recomendado) Planejar proxy via Edge Function para produção
