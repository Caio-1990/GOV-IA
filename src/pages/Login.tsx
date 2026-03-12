import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { GovButton } from '@/components/ui/GovButton';
import { Shield, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';

const COOLDOWN_SECONDS = 5; // Cooldown após falha de login

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    const t = setInterval(() => setCooldownUntil((v) => (v <= Date.now() ? 0 : v)), 1000);
    return () => clearInterval(t);
  }, [cooldownUntil]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      const { data: profileData, error: profileError } = await supabase
        .from('perfis')
        .select('id, nome, email, perfil, ativo, senha_temporaria')
        .eq('id', data.user.id)
        .single();

      if (profileError) throw profileError;

      if (!profileData.ativo) {
        await supabase.auth.signOut();
        toast.error('Sua conta ainda não foi ativada por um administrador.');
        return;
      }

      if (profileData.senha_temporaria) {
        toast.message('Por segurança, altere sua senha temporária antes de continuar.');
        navigate('/alterar-senha');
        return;
      }

      // LGPD: registra entrada do usuário em logs de auditoria (apenas login explícito, não refresh de token)
      const { error: logError } = await supabase.from('logs_auditoria').insert({
        user_id: data.user.id,
        acao: 'ENTRADA',
        detalhes: { evento: 'login', mensagem: 'Login realizado no sistema' },
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      });
      if (logError) console.error('[Login] Erro ao registrar log de entrada:', logError.message);

      toast.success('Bem-vindo ao Gov IA!');
      navigate('/assistentes');
    } catch (error: any) {
      const msg = error?.message ?? '';
      const isInvalidLogin =
        error?.status === 400 ||
        msg.toLowerCase().includes('invalid login') ||
        msg.toLowerCase().includes('invalid_credentials') ||
        msg.toLowerCase().includes('email not confirmed');
      if (isInvalidLogin) {
        toast.error(
          'Não foi possível entrar com esse e-mail e senha. Se você recebeu um convite, use o link enviado por e-mail para definir sua senha e acessar o sistema.',
          { duration: 6000 }
        );
      } else {
        toast.error(msg || 'Erro ao entrar no sistema.');
      }
      setCooldownUntil(Date.now() + COOLDOWN_SECONDS * 1000);
    } finally {
      setLoading(false);
    }
  };

  const now = Date.now();
  const inCooldown = cooldownUntil > now;
  const cooldownSeconds = inCooldown ? Math.ceil((cooldownUntil - now) / 1000) : 0;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1A2F5A] bg-gradient-to-br from-[#1A2F5A] via-[#1C1C1E] to-[#1B4332] p-4">
      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#1B4332] border-2 border-[#D4A017] mb-4">
            <Shield className="w-10 h-10 text-[#D4A017]" />
          </div>
          <h1 className="text-4xl font-bold text-[#F8F9FA] font-sora">Gov IA</h1>
        </div>

        <div className="bg-[#1C1C1E]/80 backdrop-blur-xl border border-[#2D6A4F]/30 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#F8F9FA]/80 ml-1">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#2D6A4F]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-3 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="exemplo@dominio.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[#F8F9FA]/80 ml-1">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#2D6A4F]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-3 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <GovButton
              type="submit"
              className="w-full py-4 text-lg"
              isLoading={loading}
              disabled={inCooldown}
            >
              {inCooldown ? `Aguarde ${cooldownSeconds}s para tentar novamente` : 'Entrar no Sistema'}
            </GovButton>
            <p className="mt-4 text-center text-xs text-[#F8F9FA]/50">
              Convidado? Use o link enviado por e-mail para definir sua senha e acessar.
            </p>
            <p className="mt-2 text-center text-xs flex flex-wrap justify-center gap-x-3 gap-y-1">
              <Link to="/termos-de-uso" className="text-[#D4A017] hover:underline">
                Termos de Uso
              </Link>
              <span className="text-[#F8F9FA]/40">•</span>
              <Link to="/politica-privacidade" className="text-[#D4A017] hover:underline">
                Política de Privacidade
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;