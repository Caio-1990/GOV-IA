import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { GovButton } from '@/components/ui/GovButton';
import ForgotPasswordDialog from '@/components/ForgotPasswordDialog';
import { Shield, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Registro de log de auditoria
      await (supabase as any).schema('gov_ai').from('logs_auditoria').insert({
        user_id: data.user.id,
        acao: 'login',
        user_agent: navigator.userAgent,
      });

      const { data: profile, error: profileError } = await supabase
        .from('perfis')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError) throw profileError;

      if (!profile.ativo) {
        await supabase.auth.signOut();
        toast.error('Sua conta ainda não foi ativada por um administrador.');
        return;
      }

      toast.success('Bem-vindo ao Gov IA!');
      if (profile.perfil === 'admin') {
        navigate('/admin');
      } else {
        navigate('/assistentes');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao entrar no sistema.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForgotPassword = () => {
    setResetEmail(email);
    setDialogOpen(true);
  };

  const handleSendResetLink = async () => {
    if (!resetEmail) {
      toast.error('Informe o e-mail cadastrado para receber o link.');
      return;
    }

    setResetting(true);
    try {
      const { data: existingProfile, error: profileError } = await supabase
        .from('perfis')
        .select('id')
        .eq('email', resetEmail)
        .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      if (!existingProfile) {
        toast.error('E-mail não encontrado nos registros da corporação.');
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/resetar-senha`,
      });

      if (error) throw error;

      toast.success('Link enviado! Verifique sua caixa de entrada.');
      setDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Erro ao solicitar redefinição de senha.');
    } finally {
      setResetting(false);
    }
  };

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

            <GovButton type="submit" className="w-full py-4 text-lg" isLoading={loading}>
              Entrar no Sistema
            </GovButton>

            <GovButton
              type="button"
              isLoading={resetting}
              onClick={handleOpenForgotPassword}
              className="w-full py-3 text-sm font-semibold uppercase tracking-[0.3em] bg-[#1B4332]/60 border border-[#D4A017]/60 text-[#D4A017] hover:bg-[#D4A017]/10 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A017]"
            >
              Esqueci minha senha
            </GovButton>
          </form>
        </div>
      </div>

      <ForgotPasswordDialog
        open={isDialogOpen}
        onOpenChange={setDialogOpen}
        email={resetEmail}
        onEmailChange={setResetEmail}
        onSubmit={handleSendResetLink}
        isSubmitting={resetting}
      />
    </div>
  );
};

export default Login;