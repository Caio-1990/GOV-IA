# Deploy Gov IA — Passo a passo

Guia didático para colocar o Gov IA em produção usando **flowbee.com.br** e **Cloudflare (plano gratuito)**.

Sugestão de subdomínio: **govia.flowbee.com.br** (ou **app.flowbee.com.br**).

---

## 📍 O que fazer agora?

| Se você já fez... | Próximo passo |
|-------------------|----------------|
| Nada ainda | Etapa 1 |
| Etapa 1 (build + GitHub) | **→ Etapa 2** (Deploy no Cloudflare Pages) |
| Etapa 2 (site no ar em \*.pages.dev) | Etapa 3 (domínio flowbee.com.br) |
| Etapa 3 (govia.flowbee.com.br funcionando) | Etapa 4 (HTTPS) e Etapa 5 (Supabase) |
| Tudo | Etapa 6 (testar) |

---

## Etapa 1 — Preparar o repositório e o build

### 1.1 — Commitar e enviar para o GitHub

1. Garanta que todo o código está commitado.
2. Envie para o GitHub (ou GitLab).
3. O repositório precisa estar acessível para conectar ao Cloudflare Pages.

### 1.2 — Testar o build localmente

No terminal, na pasta do projeto:

```
pnpm build
```

Ou, se usar npm:

```
npm run build
```

Se der certo, será criada a pasta `dist`. Se der erro, corrija antes de continuar.

---

## ✅ Etapa 1 concluída — Próximo passo: Etapa 2

Se você já fez a Etapa 1, agora vamos **colocar o projeto na nuvem** usando o Cloudflare Pages.

---

## Etapa 2 — Deploy no Cloudflare Pages

Objetivo: o Cloudflare vai pegar o código do seu GitHub, fazer o build e publicar o site automaticamente.

---

### Passo 2.1 — Abrir o Cloudflare

1. Abra o navegador e acesse: **https://dash.cloudflare.com**
2. Entre com seu login e senha do Cloudflare.
3. Você verá o painel principal com os seus sites (se tiver algum) ou uma tela inicial.

---

### Passo 2.2 — Ir até "Workers & Pages"

1. No **menu da esquerda** (coluna lateral), procure a opção **Workers & Pages**.
2. Clique em **Workers & Pages**.
3. Você verá uma tela com a lista de Workers e Pages (pode estar vazia).

---

### Passo 2.3 — Criar um novo projeto Pages

1. Clique no botão **Create** (canto superior direito).
2. Vai aparecer duas opções: **Worker** e **Pages**. Clique em **Pages**.
3. Depois, escolha **Connect to Git** (conectar ao Git).
4. O Cloudflare vai pedir para autorizar o **GitHub** (ou GitLab). Clique em **Connect GitHub** e faça a autorização se ainda não tiver feito.
5. Uma lista dos seus repositórios vai aparecer. Procure o repositório do **Gov IA** e clique em **Begin setup**.

---

### Passo 2.4 — Configurar o build (preencher os campos)

Na tela de configuração, você verá vários campos. Preencha assim:

| O que aparece na tela | O que você deve colocar |
|-----------------------|--------------------------|
| **Project name** | `gov-ia` (pode deixar assim ou mudar o nome) |
| **Production branch** | `main` (ou `master`, dependendo da sua branch principal) |
| **Framework preset** | Se tiver opção, escolha **None** ou **Vite** |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |

Importante: o **Build output directory** é onde o Vite coloca os arquivos prontos. Sempre `dist`.

---

### Passo 2.5 — Adicionar variáveis de ambiente (antes de dar deploy)

Antes de clicar em **Save and Deploy**, role a página para baixo até ver **Environment variables**.

1. Clique em **Add variable** (ou **Add**).
2. Adicione cada variável assim:

**Primeira variável:**
- **Variable name:** `VITE_SUPABASE_URL`
- **Value:** a URL do seu projeto Supabase (ex.: `https://abcdefgh.supabase.co`)
- **Sensitive:** deixe desmarcado.

Onde achar: Supabase → seu projeto → Settings → API → Project URL.

**Segunda variável:**
- **Variable name:** `VITE_SUPABASE_ANON_KEY`
- **Value:** a chave "anon" / "public" do Supabase.
- **Sensitive:** marque como sensível (Encrypted).

Onde achar: Supabase → seu projeto → Settings → API → Project API keys → `anon` `public`.

**Se você usa n8n (webhooks de chamados, chat, etc.):**
- Repita o processo para: `VITE_N8N_WEBHOOK_URL`, `VITE_N8N_DOCUMENT_URL`, `VITE_N8N_CHAMADOS_WEBHOOK_URL`, `VITE_N8N_WEBHOOK_SECRET` (os valores estão no seu `.env` local).

---

### Passo 2.6 — Fazer o primeiro deploy

1. Depois de preencher tudo e adicionar as variáveis, clique em **Save and Deploy**.
2. O Cloudflare vai começar a fazer o build. Você verá um log em tempo real.
3. Aguarde até aparecer uma mensagem de sucesso (geralmente 1–3 minutos).
4. Quando terminar, o Cloudflare mostra um link do tipo: `https://gov-ia.xxxxx.pages.dev`. Clique nele para ver o site no ar.

Se der erro no build, o log mostra em qual linha falhou. As causas mais comuns: variável faltando ou comando de build errado.

---

### ✅ Quando a Etapa 2 estiver pronta

O site está no ar em `https://gov-ia.xxxxx.pages.dev`. Ainda não está no seu domínio flowbee.com.br — isso vem na Etapa 3.

---

## Etapa 3 — Colocar o site no seu domínio (flowbee.com.br)

Objetivo: fazer com que **govia.flowbee.com.br** abra o seu app em vez do endereço `pages.dev`.

---

### Passo 3.1 — Abrir "Custom domains" no projeto Pages

1. Ainda no Cloudflare, você está no projeto **gov-ia** (Pages).
2. No menu lateral **interno** do projeto (ou nas abas no topo), procure **Custom domains** ou **Domains**.
3. Clique em **Custom domains**.

---

### Passo 3.2 — Adicionar govia.flowbee.com.br

1. Clique no botão **Set up a custom domain** (ou **Add custom domain**).
2. Na caixa de texto, digite: `govia.flowbee.com.br`
3. Clique em **Continue** (ou **Add**).
4. O Cloudflare vai verificar se o domínio flowbee.com.br está na sua conta.

---

### Passo 3.3 — Se flowbee.com.br JÁ está no Cloudflare

1. O Cloudflare reconhece o domínio e cria o registro DNS automaticamente.
2. Pode levar alguns minutos para propagar (geralmente menos de 5 minutos).
3. Quando aparecer um ícone de "ativo" ou "verified" ao lado de govia.flowbee.com.br, está pronto.
4. Acesse **https://govia.flowbee.com.br** no navegador para testar.

---

### Passo 3.4 — Se flowbee.com.br NÃO está no Cloudflare

1. O Cloudflare vai pedir para você adicionar o site flowbee.com.br.
2. Clique em **Add site** (ou algo parecido).
3. Digite `flowbee.com.br` e siga o assistente.
4. O Cloudflare vai mostrar **dois nameservers** (ex.: `ada.ns.cloudflare.com` e `ben.ns.cloudflare.com`).
5. Abra o painel do lugar onde você **comprou** o domínio flowbee.com.br (Registro.br, GoDaddy, Hostinger, etc.).
6. Procure a opção **Nameservers** ou **DNS** e troque para os que o Cloudflare informou.
7. Espere a propagação (pode levar até 24h; normalmente 15–60 minutos).
8. Quando o Cloudflare mostrar que o domínio está ativo, volte ao projeto Pages e repita o Passo 3.2 para adicionar `govia.flowbee.com.br`.

---

## Etapa 4 — HTTPS e segurança (com Cloudflare gratuito)

Objetivo: garantir que o site use sempre HTTPS (cadeado verde no navegador).

---

### Passo 4.1 — Abrir as configurações SSL

1. No Cloudflare, clique em **Websites** no menu lateral esquerdo.
2. Clique no site **flowbee.com.br**.
3. No submenu, clique em **SSL/TLS**.

---

### Passo 4.2 — Modo SSL

1. Na seção **Overview**, verifique se está em **Full** ou **Full (strict)**.
2. Se estiver em "Off" ou "Flexible", mude para **Full**.
3. Com isso, o tráfego entre o visitante e o Cloudflare fica criptografado (HTTPS).

---

### Passo 4.3 — Sempre usar HTTPS

1. Ainda em **SSL/TLS**, clique na aba **Edge Certificates**.
2. Procure a opção **Always Use HTTPS** e ative (ligue o switch).
3. Assim, quem acessar http://govia.flowbee.com.br será redirecionado para https://.

---

### Passo 4.4 — Headers extras

O projeto já inclui headers de segurança em `public/_headers`. O Cloudflare Pages usa esse arquivo automaticamente — não precisa fazer nada a mais.

---

## Etapa 5 — Configurar o Supabase (para login funcionar em produção)

Objetivo: informar ao Supabase que o seu app está em `https://govia.flowbee.com.br`, para que login, redefinição de senha e convites funcionem corretamente.

---

### Passo 5.1 — Abrir o Supabase

1. Acesse **https://supabase.com/dashboard**
2. Faça login e clique no projeto do **Gov IA**.

---

### Passo 5.2 — Ir até URL Configuration

1. No menu lateral esquerdo, clique em **Authentication** (autenticação).
2. Dentro de Authentication, clique em **URL Configuration** (ou **Configuração de URL**).
3. Você verá os campos **Site URL** e **Redirect URLs**.

---

### Passo 5.3 — Preencher Site URL

1. No campo **Site URL**, apague o que estiver e coloque exatamente:
   ```
   https://govia.flowbee.com.br
   ```
2. Clique em **Save** (se aparecer).

---

### Passo 5.4 — Preencher Redirect URLs

1. No campo **Redirect URLs**, adicione as linhas abaixo (uma por linha):
   ```
   https://govia.flowbee.com.br
   https://govia.flowbee.com.br/**
   ```
2. Mantenha as outras URLs que já existirem (ex.: localhost para desenvolvimento).
3. Salve as alterações.

---

### Passo 5.5 — O que isso resolve

- **Site URL:** é a URL principal do seu app. Links de e-mail (convite, redefinir senha) vão usar essa URL.
- **Redirect URLs:** lista de URLs onde o Supabase aceita redirecionar após login, alteração de senha etc. Sem isso, aparece erro "Invalid redirect URL" em produção.

---

## Etapa 6 — Testar em produção

1. Abra o navegador e acesse **https://govia.flowbee.com.br**
2. Verifique se tudo funciona:
   - [ ] Página de login carrega
   - [ ] Login com usuário e senha
   - [ ] Redirect URLs (alterar senha, redefinir) abrem a URL correta
   - [ ] Chat, assistentes, chamados funcionando
   - [ ] Cadeado HTTPS no navegador

---

## Resumo visual

```
[GitHub] → Cloudflare Pages (build) → https://govia.flowbee.com.br
                ↓
         Variáveis de ambiente
                ↓
[flowbee.com.br no Cloudflare] → DNS CNAME → Pages
                ↓
         SSL Full + Always HTTPS
                ↓
[Supabase] → Redirect URLs = https://govia.flowbee.com.br
```

---

## Problemas comuns

| Problema | O que verificar |
|----------|------------------|
| Página em branco | Abra o console (F12). Erro 404 em rotas como `/dashboard`? O projeto já inclui `public/_redirects` para fallback SPA. Se estiver no Cloudflare Pages, isso deve funcionar automaticamente. |
| "Invalid redirect URL" | Conferir Redirect URLs no Supabase e incluir exatamente a URL de produção. |
| Build falha | Conferir comando (`pnpm build` ou `npm run build`) e variáveis obrigatórias. |
| Domínio não resolve | Esperar propagação DNS (até 24h; em geral bem menos). |

---

## Checklist final

- [ ] Build local funciona
- [ ] Projeto no Cloudflare Pages criado e conectado ao Git
- [ ] Variáveis de ambiente configuradas
- [ ] Custom domain `govia.flowbee.com.br` apontando para o Pages
- [ ] SSL Full + Always HTTPS
- [ ] Supabase: Site URL e Redirect URLs com a URL de produção
- [ ] Testes de login, alteração de senha e fluxo principal
