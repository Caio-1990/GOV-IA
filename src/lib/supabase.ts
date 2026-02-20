import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  // 👇 Adicione este bloco para forçar o uso do schema gov_ai
  db: {
    schema: 'gov_ai'
  }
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
  conteudo: string;
  created_at: string;
};