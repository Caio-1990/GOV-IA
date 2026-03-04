import { useState, useEffect, useCallback } from 'react';
import { supabase, type Profile } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('gov_ai.perfis')
        .select('id, email, nome_completo, role, ativo, senha_temporaria, created_at')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Erro ao buscar perfil:', error);
        return null;
      }

      if (data) {
        const normalized: Profile = {
          ...data,
          role: (data.role ?? 'usuario') as Profile['role'],
          senha_temporaria: data.senha_temporaria ?? true,
        };
        setProfile(normalized);
        return normalized;
      }
    } catch (err) {
      console.error('Erro ao buscar perfil:', err);
    }
    return null;
  }, []);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session && mounted) {
          setUser(session.user);
          await fetchProfile(session.user.id);
        }
      } catch (err) {
        console.error('Erro ao buscar sessão:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const handleAuthChange = async (_event: string, session: any) => {
      if (!mounted) return;

      if (session) {
        setUser(session.user);
        await fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }

      if (mounted) setLoading(false);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(handleAuthChange);

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signOut = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const accessToken = (session as any)?.access_token;
      const webhook = import.meta.env.VITE_N8N_WEBHOOK_URL;

      if (webhook) {
        fetch(webhook, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({
            action: 'logout',
            user_id: profile?.id,
            user_agent: navigator.userAgent,
          }),
        }).catch(() => {
          // Não bloquear o logout por falha de envio ao webhook
        });
      }
    } catch (err) {
      console.error('Erro preparando evento de logout:', err);
    }

    await supabase.auth.signOut();
    navigate('/login');
  };

  return { user, profile, loading, signOut, refreshProfile: fetchProfile };
}