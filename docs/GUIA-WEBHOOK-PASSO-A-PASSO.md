# Guia passo a passo: Proteção dos webhooks

Guia didático para configurar a proteção dos webhooks do Gov IA. Siga na ordem.

---

## O que estamos fazendo (em uma frase)

Criar uma "senha" que só o app Gov IA e o n8n conhecem. Assim, o n8n só aceita requisições que vierem com essa senha.

---

## Parte 1 — Gerar a senha (token)

### Passo 1.1 — Abrir o terminal

- **Windows:** Abra o PowerShell ou o CMD (busque por "cmd" ou "PowerShell" no menu Iniciar).
- **Mac/Linux:** Abra o Terminal.

### Passo 1.2 — Rodar o comando

**No PowerShell (Windows):**

```powershell
[BitConverter]::ToString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).Replace("-","").ToLower()
```

**No Mac/Linux (terminal com openssl):**

```bash
openssl rand -hex 32
```

### Passo 1.3 — Copiar o resultado

Você verá algo como:

```
a7f3c9e2b1d4f6a8c0e2b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d2f4
```

**Copie essa linha inteira** e guarde. É a "senha" que vamos usar nos próximos passos.

> **Alternativa:** se não funcionar, use um gerador online: [randomkeygen.com](https://randomkeygen.com) — copie uma "CodeIgniter Encryption Key" (64 caracteres).

---

## Parte 2 — Configurar no projeto Gov IA

### Passo 2.1 — Abrir o arquivo .env

Na pasta do projeto Gov IA, abra o arquivo `.env` (se não existir, crie copiando o `.env.example`).

### Passo 2.2 — Adicionar ou editar a linha

Adicione esta linha (ou edite se já existir):

```
VITE_N8N_WEBHOOK_SECRET=COLE_AQUI_O_TOKEN_QUE_VOCE_COPIOU
```

**Exemplo** (use o seu token, não este):

```
VITE_N8N_WEBHOOK_SECRET=a7f3c9e2b1d4f6a8c0e2b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d2f4
```

### Passo 2.3 — Salvar o arquivo

Salve o `.env` e **reinicie o servidor do app** (pare e rode `pnpm dev` ou `npm run dev` de novo).

---

## Parte 3 — Configurar no n8n

Você precisa repetir os passos abaixo **em cada workflow** que tem um node Webhook (geralmente: workflow do Chat e workflow dos Documentos).

### Passo 3.1 — Abrir o n8n

Acesse o n8n no navegador (ex.: `http://localhost:5678` ou a URL do seu servidor).

### Passo 3.2 — Abrir o workflow

Clique no workflow que você usa para o **Chat** (o que recebe as mensagens do assistente).

### Passo 3.3 — Clicar no node Webhook

No desenho do workflow, localize o **primeiro node** (geralmente se chama "Webhook" ou "Webhook1").  
Clique nele para abrir as configurações no painel da direita.

### Passo 3.4 — Encontrar "Authentication"

No painel da direita, role até achar a seção **"Authentication"** ou **"Autenticação"**.

### Passo 3.5 — Escolher "Header Auth"

- O campo provavelmente está como "None" ou "Nenhum".
- Clique no menu e selecione **"Header Auth"** (ou "Autenticação por Header").

### Passo 3.6 — Preencher os campos

Devem aparecer dois campos:

| Campo        | O que digitar                        |
|-------------|--------------------------------------|
| **Name**    | `X-Webhook-Secret`                   |
| **Value**   | O mesmo token que você colocou no `.env` |

**Importante:** o valor precisa ser **idêntico** ao do `.env`. Sem espaço no início ou no fim.

### Passo 3.7 — Salvar o workflow

Clique em **"Save"** ou **"Salvar"** no canto superior direito.

### Passo 3.8 — Ativar o workflow (se estiver desativado)

Se o workflow estiver desativado (toggle desligado), ligue-o para ficar ativo.

### Passo 3.9 — Repetir no workflow de Documentos

Se você tem **outro workflow** para processar documentos com anexos, repita os passos 3.3 a 3.8 nesse workflow também.

---

## Parte 4 — Testar

1. Abra o app Gov IA no navegador.
2. Faça login e entre no Chat de um assistente.
3. Envie uma mensagem de teste.

**Se funcionou:** a resposta do assistente aparece normalmente.  
**Se deu erro:** confira se o token no `.env` e no n8n é exatamente igual e se você reiniciou o app depois de alterar o `.env`.

---

## Resumo visual (checklist)

```
[ ] 1. Gerar token (PowerShell): [BitConverter]::ToString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).Replace("-","").ToLower()
[ ] 2. Colar no .env: VITE_N8N_WEBHOOK_SECRET=seu_token
[ ] 3. Reiniciar o app
[ ] 4. No n8n (workflow Chat): Webhook → Authentication → Header Auth
      - Name: X-Webhook-Secret
      - Value: mesmo token
[ ] 5. No n8n (workflow Documentos, se tiver): repetir passo 4
[ ] 6. Salvar e ativar os workflows
[ ] 7. Testar enviando mensagem no Chat
```

---

## E se eu não quiser usar a proteção agora?

Não tem problema. Se você **não** adicionar `VITE_N8N_WEBHOOK_SECRET` no `.env`, o app continua funcionando como antes, sem enviar o header. Você pode ativar a proteção quando quiser.

---

## Problemas comuns

| Problema                         | O que verificar                                            |
|----------------------------------|------------------------------------------------------------|
| "Erro ao enviar mensagem"        | Token igual no `.env` e no n8n? App foi reiniciado?        |
| Webhook não recebe mais requisições | Header Auth no n8n está com o valor correto?              |
| Não acho "Header Auth" no n8n    | Versão do n8n pode ser antiga; atualize se possível.       |
