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
    if (!user) return;

    if (password.length < 8) {
      toast.error('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: authError } = await supabase.auth.updateUser({ password });

      if (authError) {
        toast.error('Não foi possível atualizar a senha.');
        return;
      }

      const { error: profileError } = await supabase
        .from('perfis')
        .update({ senha_temporaria: false })
        .eq('id', user.id);

      if (profileError) {
        toast.error('Não foi possível registrar a nova senha.');
        return;
      }

      const updatedProfile = await refreshProfile?.(user.id);

      if (updatedProfile?.senha_temporaria) {
        toast.warning('Ainda precisamos confirmar a troca de senha. Tente novamente.');
        return;
      }

      toast.success('Senha atualizada com sucesso!');
      navigate('/dashboard', { replace: true });

    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      toast.error('Ocorreu um erro inesperado.');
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