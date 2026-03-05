import { useState, useEffect, useCallback, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, type Profile } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<(Profile & { role: Profile['perfil'] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const isChangingPassword = useRef(false);
  const isFetchingProfile = useRef(false);
  const hasInitialized = useRef(false); // ✅ NOVO: Garantir inicialização única

  const fetchProfile = useCallback(async (userId: string) => {
    if (isFetchingProfile.current) {
      console.log('[useAuth] Já está buscando perfil, ignorando...');
      return null;
    }

    isFetchingProfile.current = true;

    try {
      console.log('[useAuth] Buscando perfil para:', userId);
      
      const { data, error } = await supabase
        .from('perfis')
        .select('id, email, nome, perfil, ativo, senha_temporaria, created_at')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('[useAuth] Erro ao buscar perfil:', error.message);
        
        if (error.code === 'PGRST301' || error.message.includes('JWT')) {
          console.log('[useAuth] Sessão inválida, fazendo logout...');
          await supabase.auth.signOut();
          setUser(null);
          setProfile(null);
          navigate('/login');
        }
        
        return null;
      }

      if (data) {
        const normalized = {
          ...data,
          role: data.perfil,
          senha_temporaria: data.senha_temporaria ?? true
        } satisfies Profile & { role: Profile['perfil'] };
        
        console.log('[useAuth] Perfil carregado:', {
          id: normalized.id,
          nome: normalized.nome,
          senha_temporaria: normalized.senha_temporaria
        });
        
        setProfile(normalized);
        return normalized;
      }
    } catch (err) {
      console.error('[useAuth] Erro inesperado ao buscar perfil:', err);
    } finally {
      isFetchingProfile.current = false;
    }

    return null;
  }, [navigate]);

  const refreshProfile = useCallback(
    async (userId?: string) => {
      const id = userId ?? user?.id;
      if (!id) return null;
      
      console.log('[useAuth] refreshProfile chamado para:', id);
      return fetchProfile(id);
    },
    [fetchProfile, user?.id]
  );

  const setPasswordChanging = useCallback((changing: boolean) => {
    console.log('[useAuth] setPasswordChanging:', changing);
    isChangingPassword.current = changing;
  }, []);

  useEffect(() => {
    // ✅ CRÍTICO: Garantir que inicializa apenas UMA vez
    if (hasInitialized.current) {
      console.log('[useAuth] useEffect já foi executado, ignorando...');
      return;
    }

    hasInitialized.current = true;
    let mounted = true;

    const init = async () => {
      try {
        console.log('[useAuth] Inicializando autenticação...');
        
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('[useAuth] Erro ao obter sessão:', error);
          if (mounted) {
            setLoading(false);
            navigate('/login');
          }
          return;
        }

        const sessionUser = data.session?.user ?? null;

        if (!mounted) return;

        if (sessionUser) {
          console.log('[useAuth] Sessão inicial encontrada:', sessionUser.id);
          setUser(sessionUser);
          await fetchProfile(sessionUser.id);
        } else {
          console.log('[useAuth] Sem sessão inicial');
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error('[useAuth] Erro ao iniciar sessão:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      console.log('[useAuth] onAuthStateChange:', event, 'user:', session?.user?.id);

      if (event === 'INITIAL_SESSION') {
        console.log('[useAuth] Ignorando evento INITIAL_SESSION (já processado no init)');
        return;
      }

      if (isChangingPassword.current) {
        console.log('[useAuth] Ignorando evento durante troca de senha');
        return;
      }

      try {
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('[useAuth] Usuário fez login:', session.user.id);
          setUser(session.user);
          await fetchProfile(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          console.log('[useAuth] Usuário deslogado');
          setUser(null);
          setProfile(null);
          navigate('/login');
        }
      } catch (err) {
        console.error('[useAuth] Erro ao reagir ao estado de auth:', err);
      }
    });

    const refreshInterval = setInterval(async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        
        if (error || !data.session) {
          console.log('[useAuth] Sessão expirada, fazendo logout...');
          await supabase.auth.signOut();
          setUser(null);
          setProfile(null);
          navigate('/login');
        } else {
          console.log('[useAuth] Token válido');
        }
      } catch (err) {
        console.error('[useAuth] Erro ao verificar token:', err);
      }
    }, 50 * 60 * 1000);

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
      clearInterval(refreshInterval);
    };
  }, []); // ✅ CRÍTICO: Array vazio - executa APENAS uma vez

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    navigate('/login');
  };

  return { 
    user, 
    profile, 
    loading, 
    signOut, 
    refreshProfile,
    setPasswordChanging
  };
}