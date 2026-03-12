# Segurança para órgão público — Gov IA

Recomendações e checklist para uso do Gov IA em ambiente governamental.

---

## 1. Prioridade imediata

### 1.1 HTTPS obrigatório

- Em produção, **todo o tráfego** deve usar HTTPS.
- Vercel, Netlify e Cloudflare Pages já redirecionam HTTP → HTTPS.
- Se usar servidor próprio (Hetzner, nginx), configure certificado (Let’s Encrypt) e redirecionamento.

### 1.2 Headers de segurança

O projeto já inclui:

- **vercel.json** — headers para deploy na Vercel
- **public/_headers** — para Cloudflare Pages e Netlify

Headers aplicados:

| Header | Função |
|--------|--------|
| `X-Frame-Options: DENY` | Evita clickjacking (não permite iframe) |
| `X-Content-Type-Options: nosniff` | Evita MIME sniffing |
| `Referrer-Policy` | Controla envio de referrer |
| `Permissions-Policy` | Restringe câmera, microfone, geolocalização |
| `Strict-Transport-Security` | Força HTTPS por 1 ano (HSTS) |

**CSP (Content-Security-Policy):** não incluído por padrão porque SPAs costumam usar inline scripts. Se necessário, configure CSP restritivo e ajuste conforme o build (hashes, nonce).

### 1.3 Checklist RLS (Row Level Security)

Verifique se as políticas estão aplicadas no Supabase:

| Tabela | INSERT | SELECT | UPDATE | DELETE |
|--------|--------|--------|--------|--------|
| perfis | dono ou admin | dono ou admin | dono ou admin | admin |
| conversas | dono | dono ou admin | dono ou admin | dono ou admin |
| mensagens | dono (via conversa) | dono ou admin | dono ou admin | dono ou admin |
| logs_auditoria | dono | dono ou admin | admin | admin |
| assistentes | admin | autenticado | admin | admin |
| permissoes_assistentes | admin | dono ou admin | admin | admin |
| solicitacoes_lgpd | dono | dono ou admin | admin | admin |
| chamados | dono | dono ou admin | admin | admin |
| consentimentos_lgpd | dono | dono | — | — |
| config_retencao | admin | autenticado | admin | admin |

Execute `sql/rls-gov_ai.sql` e confira no Supabase que as tabelas possuem RLS habilitado e políticas corretas.

---

## 2. Prioridade curto prazo

### 2.1 2FA para admins

O Supabase suporta MFA (TOTP). Para ativar:

1. Supabase Dashboard → Authentication → Providers → habilitar MFA
2. Incluir na UI um fluxo para o admin configurar o 2FA (ex.: QR Code no celular)
3. No próximo login, exigir código TOTP além da senha

Documentação: [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa)

### 2.2 Rate limiting no login

- **Implementado:** após falha de login, o botão fica desabilitado por 5 segundos.
- O Supabase também aplica rate limiting nas chamadas de Auth.

### 2.3 Política de backup

- Supabase Pro: backups automáticos diários.
- Definir retenção (ex.: 7 dias) e procedimento de restauração.
- Testar restauração periodicamente.

---

## 3. Prioridade médio prazo

- Documentar política de segurança e fluxos de dados
- Plano de resposta a incidentes (quem contactar, o que fazer em caso de vazamento)
- Testes de penetração ou auditoria antes de produção (se viável)

---

## 4. Não expor

- **service_role** — apenas em backend/n8n, nunca no frontend
- **VITE_*** — tudo que começa com VITE_ vai para o bundle; não use para chaves secretas
- Tokens e senhas em logs (o logger já sanitiza; evitar `console.log` de objetos sensíveis)
