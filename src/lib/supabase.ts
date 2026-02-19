import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ycgthzjryxkyyticrogj.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const ACCEPT_PROFILE_HEADER = 'gov_ai';

const ensureAcceptProfileHeader = (init?: RequestInit) => {
  const headers = new Headers(init?.headers);
  headers.set('Accept-Profile', ACCEPT_PROFILE_HEADER);
  return headers;
};

const customFetch = (input: RequestInfo, init?: RequestInit) => {
  return fetch(input, {
    ...init,
    headers: ensureAcceptProfileHeader(init),
  });
};

// Configura o cliente para usar o schema 'gov_ai' por padrão e habilita opções de auth.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  db: {
    schema: ACCEPT_PROFILE_HEADER,
  },
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  fetch: customFetch,
  global: {
    headers: {
      'Accept-Profile': ACCEPT_PROFILE_HEADER,
    },
  },
});

export type Profile = {
  id: string;
  nome: string;
  email: string;
  perfil: 'admin' | 'usuario';
  ativo: boolean;
  created_at: string;
};

export type Assistant = {
  id: string;
  nome: string;
  descricao: string;
  icone: string;
  ativo: boolean;
};

export type Conversation = {
  id: string;
  user_id: string;
  assistente_id: string;
  titulo: string;
  created_at: string;
};

export type Message = {
  id: string;
  conversa_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
};