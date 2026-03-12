# Fluxo n8n — Chamados de Suporte

Quando um usuário abre um chamado na plataforma Gov IA, o app envia os dados para um webhook do n8n. Este guia mostra como criar o workflow para receber o chamado e disparar **e-mail** (para chamado.gov_ia@flowbee.com.br) e **WhatsApp** (5541996625255).

---

## O que o Gov IA envia para o webhook

O frontend faz um `POST` com JSON no corpo:

```json
{
  "id": "uuid-do-chamado",
  "assunto": "Ex.: Erro ao enviar mensagem",
  "descricao": "Texto completo que o usuário escreveu",
  "prioridade": "baixa" | "media" | "alta",
  "status": "Aberto",
  "created_at": "2026-03-11T14:30:00.000Z",
  "user_nome": "Nome do usuário",
  "user_email": "email@exemplo.gov.br"
}
```

Headers opcionais (se configurado no app):

- `X-Webhook-Secret`: mesmo valor de `VITE_N8N_WEBHOOK_SECRET` (ver [GUIA-WEBHOOK-PASSO-A-PASSO.md](./GUIA-WEBHOOK-PASSO-A-PASSO.md))

---

## Parte 1 — Criar o workflow no n8n

### Passo 1 — Novo workflow

1. Abra o n8n.
2. Clique em **Add workflow** / **Novo workflow**.

### Passo 2 — Node Webhook

1. Arraste um node **Webhook** para o canvas (ou use o “+”).
2. Clique no node Webhook para abrir as configurações.
3. Em **Webhook URLs**:
   - **HTTP Method:** `POST`
   - **Path:** deixe o padrão gerado (ex.: `abc123`) ou defina um path customizado.
4. Em **Authentication**:
   - Selecione **Header Auth**.
   - **Name:** `X-Webhook-Secret`
   - **Value:** o mesmo token que está em `VITE_N8N_WEBHOOK_SECRET` no `.env` do app.
5. Clique em **Listen for Test Event** e salve o workflow (para o n8n gerar a URL).
6. **Copie a URL do Webhook** (ex.: `https://seu-n8n.com/webhook/abc123`) — ela vai no `.env` como `VITE_N8N_CHAMADOS_WEBHOOK_URL`.

---

## Parte 2 — E-mail (Resend ou SMTP)

### Passo 2.1 — Node de E-mail

1. Adicione um node **HTTP Request** ou o node **Resend** / **Send Email** (SMTP), conforme o que você usa.
2. Conecte o node **Webhook** ao node de e-mail (o body do webhook passa para o próximo node).

### Passo 2.2 — Configurar o envio

- **Para:** `chamado.gov_ia@flowbee.com.br`
- **Assunto:** ex.: `[Gov IA] Chamado: {{ $json.assunto }}`
- **Corpo (HTML ou texto):** use os campos do JSON:

Exemplo de corpo (HTML):

```html
<p><strong>Novo chamado Gov IA</strong></p>
<p><strong>Assunto:</strong> {{ $json.assunto }}</p>
<p><strong>Prioridade:</strong> {{ $json.prioridade }}</p>
<p><strong>Usuário:</strong> {{ $json.user_nome }} ({{ $json.user_email }})</p>
<p><strong>Descrição:</strong></p>
<p>{{ $json.descricao }}</p>
<p><em>ID: {{ $json.id }} | Data: {{ $json.created_at }}</em></p>
```

Se usar **Resend**, configure a API key nas credenciais do node.

---

## Parte 3 — WhatsApp

### Passo 3.1 — Node WhatsApp

O n8n suporta várias integrações (Evolution API, Twilio, WhatsApp Business API, etc.). Use o node da integração que você já utiliza.

1. Adicione o node (ex.: **Evolution API**, **Twilio** ou outro).
2. Conecte o **Webhook** também a esse node (ou use o output do Webhook em paralelo ao e-mail).

### Passo 3.2 — Mensagem

Configure:

- **Número de destino:** `5541996625255` (com DDI e DDD).
- **Mensagem:** texto curto, por exemplo:

```
🔔 Gov IA - Novo chamado

{{ $json.user_nome }} ({{ $json.user_email }})
Assunto: {{ $json.assunto }}
Prioridade: {{ $json.prioridade }}

{{ $json.descricao }}

ID: {{ $json.id }}
```

---

## Parte 4 — Ativar e testar

1. **Salve** o workflow.
2. **Ative** o workflow (toggle em cima).
3. No app Gov IA, configure no `.env`:
   - `VITE_N8N_CHAMADOS_WEBHOOK_URL` = URL copiada do Webhook
   - `VITE_N8N_WEBHOOK_SECRET` = mesmo valor usado no Header Auth
4. Reinicie o app, abra um chamado de teste e verifique:
   - E-mail em chamado.gov_ia@flowbee.com.br
   - Mensagem no WhatsApp 5541996625255

---

## Resumo visual (estrutura do fluxo)

```
[Webhook POST]  →  [Enviar E-mail → chamado.gov_ia@flowbee.com.br]
               ↘  [Enviar WhatsApp → 5541996625255]
```

---

## Variáveis no .env

| Variável                       | Onde usar          |
|-------------------------------|--------------------|
| `VITE_N8N_CHAMADOS_WEBHOOK_URL` | URL do Webhook n8n |
| `VITE_N8N_WEBHOOK_SECRET`       | Header Auth do Webhook |

Se `VITE_N8N_CHAMADOS_WEBHOOK_URL` não estiver definida, o app continua salvando o chamado no Supabase, mas não dispara o webhook.
