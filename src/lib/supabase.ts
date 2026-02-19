import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ycgthzjryxkyyticrogj.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Configura o cliente para usar o schema 'gov_ai' por padrão
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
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
  content: string;
  created_at: string;
};