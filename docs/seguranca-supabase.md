# Segurança no Supabase — Gov IA

Guia para configurar políticas de senha e sessão no Supabase, adequadas a órgãos públicos e LGPD.

---

## 1. Política de senha

### Onde configurar

**Supabase Dashboard** → **Authentication** → **Providers** → **Email** → **Password requirements**

URL direta: `https://supabase.com/dashboard/project/<SEU_PROJETO>/auth/providers`

### Recomendações

| Configuração | Recomendação |
|--------------|--------------|
| **Tamanho mínimo** | 8 caracteres ou mais |
| **Caracteres obrigatórios** | Dígitos, letras minúsculas, maiúsculas e símbolos |
| **Senhas vazadas** | Habilitar (Pro Plan), se disponível |

**Obs.:** Senhas com menos de 8 caracteres não são recomendadas.

### Impacto em usuários existentes

- Usuários atuais continuam conseguindo fazer login com a senha atual.
- Se a senha não atender aos novos requisitos, eles verão `WeakPasswordError` ao tentar **alterar** a senha ou em outras operações sensíveis.

---

## 2. Sessão e JWT

### Onde configurar

**Supabase Dashboard** → **Project Settings** (ícone engrenagem) → **Authentication** → **Sessions**

Ou: **Authentication** → **Sessions**

### Configurações principais

| Configuração | Descrição | Sugestão |
|--------------|-----------|----------|
| **JWT expiry** | Tempo de validade do access token | 1 hora (padrão) |
| **Time-box user sessions** | Sessão encerra após X tempo | Opcional (ex.: 8h para órgãos públicos) |
| **Inactivity timeout** | Encerra sessão após inatividade | Opcional (ex.: 30 min) |
| **Single session per user** | Mantém apenas a sessão mais recente | Opcional, aumenta segurança |

**Obs.:** Limite de sessão e inatividade exigem **Pro Plan**.

### Recomendações

- **JWT expiry:** Manter em 1 hora. Não abaixar de 5 minutos.
- Para maior segurança em ambiente sensível: ativar **Single session per user**.
- Para inatividade: 30 minutos a 1 hora costuma ser adequado.

---

## 3. Checklist rápido

1. [ ] Definir tamanho mínimo de senha (≥ 8 caracteres)
2. [ ] Definir requisitos de caracteres (dígitos, maiúsculas, minúsculas, símbolos)
3. [ ] Revisar JWT expiry (padrão 1h)
4. [ ] Avaliar Single session per user (Pro Plan)
5. [ ] Avaliar Inactivity timeout (Pro Plan)

---

## 4. Referências

- [Password security | Supabase Docs](https://supabase.com/docs/guides/auth/password-security)
- [User sessions | Supabase Docs](https://supabase.com/docs/guides/auth/sessions)
