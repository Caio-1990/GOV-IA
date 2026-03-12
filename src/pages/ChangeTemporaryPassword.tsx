import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { GovButton } from '@/components/ui/GovButton';
import { ShieldCheck, LockKeyhole, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

const ChangeTemporaryPassword = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Não redireciona enquanto o auth está carregando: o link do e-mail traz o token no # da URL
  // e o Supabase precisa processar antes; senão mandamos para /login e perdemos a sessão.
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050B17]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#D4A017] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#F8F9FA]/70 text-sm">Processando seu acesso...</p>
        </div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (password.length < 8) {
      toast.error('A nova senha deve ter pelo menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }

    setIsLoading(true);

    try {
      // Atualiza a senha do usuário autenticado via Supabase Auth
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        toast.error('Não foi possível atualizar a senha. Tente novamente.');
        return;
      }

      // Atualiza o registro em gov_ai.perfis para remover o flag de senha temporária
      if (profile?.id) {
        await supabase
          .from('perfis')
          .update({ senha_temporaria: false })
          .eq('id', profile.id);
      }

      toast.success('Senha atualizada com sucesso. Você já pode utilizar o Gov IA normalmente.');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Ocorreu um erro inesperado ao atualizar a senha.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050B17] bg-gradient-to-br from-[#050B17] via-[#0B1221] to-[#1B4332] p-4">
      <div className="w-full max-w-lg">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#1B4332] border-2 border-[#D4A017] mb-4 shadow-[0_18px_45px_rgba(0,0,0,0.65)]">
            <ShieldCheck className="w-10 h-10 text-[#D4A017]" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#F8F9FA] font-sora">
            Altere sua senha temporária
          </h1>
          <p className="mt-3 text-sm text-[#F8F9FA]/70 max-w-md">
            Por segurança, senhas temporárias só podem ser usadas uma vez. Defina agora uma senha
            forte e exclusiva. Ela será utilizada para todos os próximos acessos ao Gov IA.
          </p>
        </div>

        <div className="bg-[#1C1C1E]/90 backdrop-blur-xl border border-[#2D6A4F]/40 rounded-2xl p-8 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#1A2F5A] border border-[#D4A017]/40 flex items-center justify-center">
              <LockKeyhole className="w-5 h-5 text-[#D4A017]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#F8F9FA]">
                Segurança de primeiro acesso
              </p>
              <p className="text-xs text-[#F8F9FA]/50">
                Não compartilhe esta senha. Ela é pessoal e intransferível.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#F8F9FA]/80 ml-1">
                Nova senha
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#2D6A4F]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/40 rounded-xl py-3 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="Crie uma senha forte"
                  autoComplete="new-password"
                />
              </div>
              <p className="text-[11px] text-[#F8F9FA]/45 ml-1">
                Use pelo menos 8 caracteres, misturando letras maiúsculas, minúsculas, números e
                símbolos.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[#F8F9FA]/80 ml-1">
                Confirmar nova senha
              </label>
              <div className="relative">
                <CheckCircle2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#2D6A4F]" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/40 rounded-xl py-3 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="Repita a nova senha"
                  autoComplete="new-password"
                />
              </div>
            </div>

            <GovButton
              type="submit"
              className="w-full py-3.5 text-base mt-4"
              isLoading={isLoading}
            >
              Confirmar nova senha
            </GovButton>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangeTemporaryPassword;

