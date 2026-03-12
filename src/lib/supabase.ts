import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    // Não especificamos 'lock' - deixa o padrão do Supabase
  },
  db: {
    schema: 'gov_ai',
  },
});

// Cliente auxiliar sem sessão persistida, usado para operações administrativas
// que não devem alterar o token de autenticação atual no navegador.
const memoryStorage = {
  getItem: (_key: string) => null,
  setItem: (_key: string, _value: string) => {
    // noop
  },
  removeItem: (_key: string) => {
    // noop
  },
};

export const supabaseAdminClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
    storage: memoryStorage as any,
  },
  db: {
    schema: 'gov_ai',
  },
});

export type Profile = {
  id: string;
  email: string;
  nome: string;
  perfil: 'admin' | 'usuario';
  ativo: boolean;
  senha_temporaria: boolean;
  /** Se true, o usuário (não admin) pode acessar a tela Dashboard; só admin vê dados de todos. */
  acesso_dashboard?: boolean;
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