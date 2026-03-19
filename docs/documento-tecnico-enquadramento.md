# Documento Técnico — Enquadramento e Conformidade (Parecer/Edital)

**Projeto**: Gov IA  
**Cliente**: [PREENCHER]  
**Órgão/Área demandante**: [PREENCHER]  
**Processo/Protocolo**: [PREENCHER]  
**Referência**: Parecer Técnico nº [PREENCHER] / Edital nº [PREENCHER] / TR nº [PREENCHER]  
**Versão do documento**: v[1.0] — [DD/MM/AAAA]  
**Responsável técnico**: [PREENCHER: nome, cargo, e-mail, telefone]

---

## 1. Objetivo

Este documento tem como objetivo **demonstrar o enquadramento técnico** do projeto **Gov IA** em relação aos requisitos apresentados em **parecer(es) técnico(s)** e/ou **edital/TR**, por meio de:

- **Matriz de aderência** (requisito → evidência entregue);
- **Descrição técnica do que foi implementado/entregue**;
- **Referências a artefatos** (documentos, prints, links, repositório, scripts, configurações).

---

## 2. Escopo avaliado

### 2.1 Entregáveis considerados

- **Aplicação web (frontend)**: React + TypeScript + Vite  
- **Autenticação e banco**: Supabase (Auth + Postgres), com **RLS**  
- **Automação / integrações**: n8n via webhooks  
- **Documentação e checklists**: `docs/` e `sql/` (scripts e guias)

### 2.2 Itens fora de escopo (se aplicável)

- [PREENCHER: itens explicitamente não solicitados no edital/parecer]
- [PREENCHER: dependências do cliente, como infraestrutura/homologação/acessos]

---

## 3. Referências (fontes oficiais)

Liste aqui exatamente os documentos que serão comparados:

- **Parecer Técnico**: [PREENCHER: nome/numeração/data]  
  - Seção/Capítulo: [PREENCHER]  
  - Página/Item: [PREENCHER]
- **Edital/TR**: [PREENCHER: nome/numeração/data]  
  - Seção/Capítulo: [PREENCHER]  
  - Página/Item: [PREENCHER]
- **Outros anexos**: [PREENCHER]

---

## 4. Resumo executivo (para decisão)

### 4.1 Síntese de conformidade

- **Requisitos avaliados**: [PREENCHER: total]
- **Atendidos**: [PREENCHER]
- **Atendidos com ressalvas**: [PREENCHER]
- **Não aplicáveis**: [PREENCHER]
- **Pendentes (se houver)**: [PREENCHER]

### 4.2 Conclusão

Com base na matriz de aderência e nas evidências anexadas, conclui-se que:

- [PREENCHER: “o projeto está enquadrado e atende integralmente aos itens X, Y, Z…”]
- [PREENCHER: “os itens A/B dependem de ação do cliente (ex.: configuração de infra)…”]
- [PREENCHER: “o item C não é aplicável por… (justificativa objetiva)”]

---

## 5. Visão técnica do sistema (alto nível)

### 5.1 Arquitetura resumida

- **Frontend (Vite/React)**: aplicação SPA, rotas via React Router
- **Supabase**:
  - Auth para login/sessão
  - Postgres com schema dedicado (`gov_ai`)
  - **RLS** para controle de acesso a dados
- **n8n**:
  - Webhooks para processamento de chat (com e sem anexos)
  - Webhook opcional para fluxo de chamados/atendimento

### 5.2 Segurança (pontos objetivos)

- **Chaves sensíveis**:
  - Chaves públicas (anon) ficam no frontend (conforme modelo Supabase)
  - **Service role key**: **não** é armazenada no frontend; permanece em backend/n8n
- **RLS (Row Level Security)**:
  - políticas aplicadas via scripts SQL
- **Webhooks**:
  - header opcional `X-Webhook-Secret` para validação no n8n
- **Produção**:
  - checklist e hardening documentados (HTTPS/headers/configurações)

---

## 6. Matriz de aderência (requisito → evidência)

> Use esta tabela como comparativo direto. Você pode copiar e colar o texto do requisito do parecer/edital e referenciar a evidência já enviada.

Legenda de status:
- **Atendido**: entregue e comprovado por evidência
- **Atendido com ressalva**: entregue, mas depende de condição externa/config do cliente/homologação
- **Não aplicável**: não se aplica ao objeto/escopo do edital/parecer (justificar)
- **Pendente**: ainda não entregue (se existir, descreva plano e prazo)

| ID | Fonte (Parecer/Edital) | Seção/Item/Página | Requisito (texto) | Interpretação técnica (objetiva) | Evidência entregue (anexo/link) | Status | Observações |
|---:|---|---|---|---|---|---|---|
| 1 | [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] | [Atendido] | [PREENCHER] |
| 2 | [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] | [Atendido] | [PREENCHER] |
| 3 | [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] | [Atendido com ressalva] | [PREENCHER] |

---

## 7. Evidências (organização sugerida)

> A ideia é você apontar para o que já enviou (e-mails, anexos, links, repositório, prints). Se possível, padronize nomes de anexos para facilitar auditoria.

### 7.1 Documentação

- `README.md` — visão geral, setup, variáveis de ambiente e scripts
- `docs/deploy-producao.md` — checklist de produção
- `docs/protecao-webhook-n8n.md` — proteção e hardening do webhook
- `docs/seguranca-orgao-publico.md` — checklist de segurança para órgão público
- `docs/seguranca-supabase.md` — políticas de sessão e senha (Auth)
- `docs/rls-readme.md` — políticas RLS (schema `public`)
- `docs/admin-user-creation.md` — criação de usuários via Admin (service role fora do cliente)

### 7.2 Scripts e banco (Supabase)

- `sql/rls-gov_ai.sql`
- `sql/rls-consentimentos-lgpd.sql`
- `sql/rls-policies.sql`
- `sql/create-chamados.sql`
- `sql/create-get_my_vw_consumo_usuarios-function.sql`

### 7.3 Evidência operacional (prints/logs)

- [PREENCHER: print do login]
- [PREENCHER: print do consentimento]
- [PREENCHER: print do chat/histórico]
- [PREENCHER: print da tela de suporte/chamados]
- [PREENCHER: print do Supabase (policies/RLS habilitada)]
- [PREENCHER: print do n8n (workflow e validação do segredo)]

---

## 8. Pontos de contestação (se o cliente alegou não enquadramento)

> Esta seção é para responder objetivamente “o que foi alegado” vs “o que foi entregue”.

| Alegação do cliente | Interpretação (o que isso significa tecnicamente) | Resposta (evidência objetiva) | Resultado |
|---|---|---|---|
| [PREENCHER] | [PREENCHER] | [PREENCHER: link/anexo + trecho do requisito] | [Resolvido / Em análise] |

---

## 9. Riscos, dependências e premissas

- **Dependências do cliente**:
  - [PREENCHER: ex. liberação de DNS/HTTPS, contas Supabase/n8n, redirects de auth]
- **Premissas**:
  - [PREENCHER: ex. ambiente de homologação disponível, usuários convidados etc]
- **Riscos**:
  - [PREENCHER: ex. webhook exposto sem IP allowlist, falta de 2FA, etc]

---

## 10. Anexos

- **Anexo A** — Cópia do(s) requisito(s) do parecer/edital utilizado(s) na comparação
- **Anexo B** — Evidências (prints)
- **Anexo C** — Lista de arquivos entregues / links
- **Anexo D** — Histórico de comunicação (opcional)

