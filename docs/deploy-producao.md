# Deploy e produção — Gov IA

Checklist e boas práticas para colocar o Gov IA em produção.

---

## 1. Variáveis de ambiente

| Variável | Descrição | Onde |
|----------|-----------|------|
| `VITE_SUPABASE_URL` | URL do projeto Supabase | Frontend (.env) |
| `VITE_SUPABASE_ANON_KEY` | Chave anônima ( pública ) | Frontend (.env) |
| `VITE_N8N_WEBHOOK_URL` | URL do webhook n8n | Frontend (.env) |
| `VITE_N8N_DOCUMENT_URL` | URL do webhook de documentos | Frontend (.env) |
| `service_role` | Nunca no frontend | Apenas n8n / backend |

---

## 2. Supabase

1. [ ] Política de senha configurada (`docs/seguranca-supabase.md`)
2. [ ] RLS aplicado (`sql/rls-gov_ai.sql`)
3. [ ] Função `is_admin()` criada
4. [ ] URL de redirecionamento configurada em Auth (Redirect URLs)
5. [ ] URL do site em Authentication → URL configuration

---

## 3. Frontend (Vite / React)

1. [ ] Build de produção: `pnpm build` ou `npm run build`
2. [ ] Servir via HTTPS
3. [ ] `.env` e `.env.production` não versionados
4. [ ] Headers de segurança já em `vercel.json` e `public/_headers` (Vercel, Cloudflare, Netlify)

---

## 4. Infraestrutura (Hetzner, Cloudflare, etc.)

1. [ ] HTTPS ativado (Cloudflare ou certificado)
2. [ ] DNS apontando para o servidor
3. [ ] Firewall / regras de acesso ajustadas
4. [ ] n8n acessível apenas de redes confiáveis (não exposto à internet, se possível)

---

## 5. LGPD e conformidade

1. [ ] Política de Privacidade publicada e acessível
2. [ ] Termos de Uso publicados
3. [ ] Consentimento registrado no primeiro acesso
4. [ ] Logs de entrada/saída ativos
5. [ ] Contato (privacidade@flowbee.com.br) válido

---

## 6. Segurança (órgão público)

Consulte **docs/seguranca-orgao-publico.md** para checklist completo (HTTPS, headers, RLS, 2FA, backup).

---

## 7. Testes pré-deploy

1. [ ] Login como usuário comum
2. [ ] Login como admin
3. [ ] Fluxo de consentimento
4. [ ] Chat com assistente
5. [ ] Logs de auditoria
6. [ ] Alteração de senha temporária
