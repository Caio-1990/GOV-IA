import { useState, useEffect } from 'react';
import { supabase, type Profile } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('perfis')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (!error && data) {
        setProfile(data as Profile);
      }
    } catch (err) {
      console.error('Erro ao buscar perfil:', err);
    }
  };

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session && mounted) {
          setUser(session.user);
          fetchProfile(session.user.id);
        }
      } catch (err) {
        console.error('Erro ao buscar sessão:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUser(session.user);
        fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    // Enviar um evento mínimo ao n8n para registro de logout (nunca enviar dados sensíveis do cliente)
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = (session as any)?.access_token;
      const webhook = import.meta.env.VITE_N8N_WEBHOOK_URL;

      if (webhook) {
        // Fire-and-forget: o n8n deve validar o JWT e gravar o log com service_role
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
      // Se não conseguir recuperar sessão, prosseguir com signOut normalmente
      console.error('Erro preparando evento de logout:', err);
    }

    await supabase.auth.signOut();
    navigate('/login');
  };

  return { user, profile, loading, signOut };
}