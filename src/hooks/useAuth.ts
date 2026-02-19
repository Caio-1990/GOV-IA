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
      const res = await supabase.from('gov_ai.perfis').select('*').eq('id', userId).single();
      const data = (res as any).data;
      const error = (res as any).error;
      if (!error && data) {
        setProfile(data);
      }
    } catch (err) {
      console.error('Erro ao buscar perfil:', err);
    }
  };

  useEffect(() => {
    let mounted = true;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const init = async () => {
      try {
        const res = await supabase.auth.getSession();
        const session = (res as any)?.data?.session ?? null;
        if (session && mounted) {
          setUser(session.user);
          // fetch profile but don't block rendering
          fetchProfile(session.user.id);
        }
      } catch (err) {
        console.error('Erro ao buscar sessão:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    // safety timeout: ensure we don't stay loading forever
    timeoutId = setTimeout(() => {
      if (mounted) {
        console.warn('Auth initialization timed out, proceeding without session.');
        setLoading(false);
      }
    }, 6000);

    init();

    // Subscribe to auth changes - handle different return shapes safely
    const listener = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      try {
        if (session) {
          setUser(session.user);
          fetchProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (e) {
        console.error('Erro no listener de auth:', e);
      } finally {
        if (mounted) setLoading(false);
      }
    });

    // Cleanup safely depending on the listener shape
    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
      try {
        const maybeSub = (listener as any)?.data?.subscription ?? (listener as any)?.subscription ?? null;
        if (maybeSub && typeof maybeSub.unsubscribe === 'function') {
          maybeSub.unsubscribe();
        } else if (typeof (listener as any)?.unsubscribe === 'function') {
          (listener as any).unsubscribe();
        }
      } catch (e) {
        // ignore
      }
    };
  }, []);

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Erro ao deslogar:', err);
    }
    navigate('/login');
  };

  return { user, profile, loading, signOut };
}