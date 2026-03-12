import { useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, type Profile } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<(Profile & { role: Profile['perfil'] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('perfis')
        .select('id, email, nome, perfil, ativo, senha_temporaria, acesso_dashboard, created_at')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('[useAuth] Erro ao buscar perfil:', error.message);
        return null;
      }

      if (data) {
        const normalized = {
          ...data,
          role: data.perfil,
          senha_temporaria: data.senha_temporaria ?? false,
          acesso_dashboard: data.acesso_dashboard ?? false,
        } satisfies Profile & { role: Profile['perfil'] };
        
        setProfile(normalized);
        return normalized;
      }
    } catch (err) {
      console.error('[useAuth] Erro inesperado:', err);
    }
    return null;
  }, []);

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (!mounted) return;

        if (session?.user) {
          setUser(session.user);
          // Não bloqueia o estado de autenticação enquanto carrega o perfil
          void fetchProfile(session.user.id);
        }

        setLoading(false);
      } catch (error) {
        console.error('[useAuth] Erro na inicialização:', error);
        if (mounted) setLoading(false);
      }
    };

    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === 'SIGNED_IN' && session?.user) {
        setUser(session.user);
        // Evita travar a UI caso a busca de perfil demore
        void fetchProfile(session.user.id);
        setLoading(false);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signOut = async () => {
    setLoading(true);
    // LGPD: registra saída ANTES de deslogar (precisa estar autenticado para o insert)
    if (user?.id) {
      try {
        await supabase.from('logs_auditoria').insert({
          user_id: user.id,
          acao: 'SAIDA',
          detalhes: { evento: 'logout', mensagem: 'Logout realizado no sistema' },
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
        });
      } catch (e) {
        console.error('[useAuth] Erro ao registrar log de saída:', e);
      }
    }
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setLoading(false);
    navigate('/login');
  };

  return { 
    user, 
    profile, 
    loading, 
    signOut
  };
}