/**
 * E-mail de suporte: acesso apenas à tela de Chamados (com dashboard).
 * Cadastre manualmente no Supabase como admin.
 */
const SUPORTE_EMAIL = 'chamado.gov_ia@flowbee.com.br';

export const isSuporteUser = (email?: string) =>
  !!email && email.trim().toLowerCase() === SUPORTE_EMAIL;

export const isOcultoNaListaAdmin = (email?: string) => isSuporteUser(email);
