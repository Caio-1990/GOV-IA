"use client";

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { GovButton } from '@/components/ui/GovButton';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

const AlterarSenha = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) {
      console.warn('[AlterarSenha] Submit ignorado: usuário não definido.');
      return;
    }

    if (password.length < 8) {
      toast.error('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }

    setIsSubmitting(true);
    console.log('[AlterarSenha] Iniciando troca de senha para userId:', user.id);

    try {
      // 1) Atualiza a senha no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.updateUser({ password });
      if (authError) {
        console.error('[AlterarSenha] Erro no Auth:', authError.message, authError);
        throw authError;
      }
      console.log('[AlterarSenha] Senha do Auth atualizada.', authData?.user?.id ? 'OK' : '');

      // 2) Atualiza o perfil (gov_ai.perfis) para remover a flag de senha temporária
      const { data: updateData, error: profileError } = await supabase
        .from('perfis')
        .update({ senha_temporaria: false })
        .eq('id', user.id)
        .select('id, senha_temporaria');

      if (profileError) {
        console.error('[AlterarSenha] Erro ao atualizar perfil (RLS/rede):', profileError.message, profileError);
        toast.error(`Falha ao atualizar perfil: ${profileError.message}. Verifique as políticas RLS.`);
        return;
      }

      const updated = Array.isArray(updateData) ? updateData[0] : updateData;
      if (!updated || (updated as { senha_temporaria?: boolean }).senha_temporaria !== false) {
        console.warn('[AlterarSenha] UPDATE não retornou linha com senha_temporaria=false.', updateData);
        toast.error('Perfil não foi atualizado. Tente novamente ou contate o suporte.');
        return;
      }
      console.log('[AlterarSenha] Perfil atualizado com sucesso.');

      toast.success('Senha atualizada com sucesso!');

      // 3) Atualiza o estado do perfil no cliente e redireciona (evita full reload e loop)
      await refreshProfile(user.id);
      navigate('/dashboard', { replace: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Ocorreu um erro inesperado.';
      console.error('[AlterarSenha] Erro ao alterar senha:', error);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050B17]">
        <p className="text-[#F8F9FA]">Carregando sessão...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center p-6">
        <GovCard title="Altere sua senha temporária" icon={<Lock className="w-5 h-5" />}>
          <p className="text-sm text-[#F8F9FA]/60 mb-6">
            Por segurança, toda senha criada pelo administrador precisa ser trocada no primeiro acesso.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-[#F8F9FA]/60">Nova senha</label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-[#2D6A4F]/40 bg-[#0F1625]/60 px-4 py-3 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017] transition"
                minLength={8}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-[#F8F9FA]/60">Confirme a nova senha</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-2xl border border-[#2D6A4F]/40 bg-[#0F1625]/60 px-4 py-3 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017] transition"
                required
              />
            </div>
            <GovButton type="submit" className="w-full" isLoading={isSubmitting}>
              Confirmar nova senha
            </GovButton>
          </form>
        </GovCard>
      </main>
    </div>
  );
};

export default AlterarSenha;