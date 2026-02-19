import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const ACCEPT_PROFILE_HEADER = 'gov_ai';

const ensureAcceptProfileHeader = (init?: RequestInit) => {
  const headers = new Headers(init?.headers);
  headers.set('Accept-Profile', ACCEPT_PROFILE_HEADER);

  if (supabaseAnonKey && !headers.has('apikey')) {
    headers.set('apikey', supabaseAnonKey);
  }

  return headers;
};

const customFetch = (input: RequestInfo, init?: RequestInit) => {
  return fetch(input, {
    ...init,
    headers: ensureAcceptProfileHeader(init),
  });
};

let supabaseClient: SupabaseClient;

if (supabaseUrl && supabaseAnonKey) {
  console.log('Supabase client initialized successfully.');
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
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
} else {
  console.error('Supabase URL or Anon Key is missing. Please check your environment variables.');
  console.error(`VITE_SUPABASE_URL is set: ${!!supabaseUrl}`);
  console.error(`VITE_SUPABASE_ANON_KEY is set: ${!!supabaseAnonKey}`);

  const createMissingEnvError = () =>
    new Error('Supabase client not initialized. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');

  const mockClient = {
    from: () => {
      throw createMissingEnvError();
    },
    auth: {
      signInWithPassword: () => {
        throw createMissingEnvError();
      },
      signUp: () => {
        throw createMissingEnvError();
      },
      signOut: () => {
        throw createMissingEnvError();
      },
      getSession: () => {
        throw createMissingEnvError();
      },
      onAuthStateChange: () => ({
        data: {
          subscription: {
            unsubscribe: () => undefined,
          },
        },
      }),
    },
  } as unknown as SupabaseClient;

  supabaseClient = mockClient;
}

export const supabase = supabaseClient;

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