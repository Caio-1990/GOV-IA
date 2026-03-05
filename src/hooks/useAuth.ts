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
        .select('id, email, nome, perfil, ativo, senha_temporaria, created_at')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Erro ao buscar perfil:', error.message);
        return null;
      }

      if (data) {
        const normalized = {
          ...data,
          role: data.perfil,
          senha_temporaria: data.senha_temporaria ?? true
        } satisfies Profile & { role: Profile['perfil'] };

        setProfile(normalized);
        return normalized;
      }
    } catch (err) {
      console.error('Erro inesperado ao buscar perfil:', err);
    }

    return null;
  }, []);

  const refreshProfile = useCallback(
    async (userId?: string) => {
      const id = userId ?? user?.id;
      if (!id) return null;
      return fetchProfile(id);
    },
    [fetchProfile, user?.id]
  );

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const sessionUser = data.session?.user ?? null;

        if (!mounted) return;

        if (sessionUser) {
          setUser(sessionUser);
          await fetchProfile(sessionUser.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error('Erro ao iniciar sessão:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      try {
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error('Erro ao reagir ao estado de auth:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return { user, profile, loading, signOut, refreshProfile };
}
