"use client";

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { supabase, type Profile, type Assistant } from '@/lib/supabase';
import { GovCard } from '@/components/ui/GovCard';
import { GovButton } from '@/components/ui/GovButton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus, ShieldCheck, Bot, User, Mail, Lock, Check } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const Settings = () => {
  const { profile } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Form state for new user
  const [newUser, setNewUser] = useState({
    nome: '',
    email: '',
    password: '',
    perfil: 'usuario' as 'admin' | 'usuario'
  });

  useEffect(() => {
    if (profile?.perfil === 'admin') {
      fetchAdminData();
    }
  }, [profile]);

  const fetchAdminData = async () => {
    setLoading(true);
    const { data: usersData } = await supabase.from('perfis').select('*').order('nome');
    const { data: assistantsData } = await supabase.from('assistentes').select('*').eq('ativo', true).order('nome');
    
    if (usersData) setUsers(usersData);
    if (assistantsData) setAssistants(assistantsData);
    setLoading(false);
  };

  const fetchUserPermissions = async (userId: string) => {
    setSelectedUser(userId);
    const { data, error } = await supabase
      .from('permissoes_assistentes')
      .select('assistente_id')
      .eq('user_id', userId);
    
    if (!error && data) {
      setUserPermissions(data.map(p => p.assistente_id));
    } else {
      setUserPermissions([]);
    }
  };

  const togglePermission = async (assistantId: string) => {
    if (!selectedUser) return;

    const hasPermission = userPermissions.includes(assistantId);
    
    if (hasPermission) {
      const { error } = await supabase
        .from('permissoes_assistentes')
        .delete()
        .eq('user_id', selectedUser)
        .eq('assistente_id', assistantId);
      
      if (!error) {
        setUserPermissions(prev => prev.filter(id => id !== assistantId));
        toast.success('Acesso removido.');
      }
    } else {
      const { error } = await supabase
        .from('permissoes_assistentes')
        .insert({ user_id: selectedUser, assistente_id: assistantId });
      
      if (!error) {
        setUserPermissions(prev => [...prev, assistantId]);
        toast.success('Acesso concedido.');
      }
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Nota: Em um ambiente real, a criação de usuários por admin deve ser feita via Edge Function 
      // ou Admin API para evitar deslogar o admin atual. Aqui simulamos o fluxo.
      const { data, error } = await supabase.auth.signUp({
        email: newUser.email,
        password: newUser.password,
        options: {
          data: { nome: newUser.nome }
        }
      });

      if (error) throw error;

      // Atualiza o perfil para o tipo selecionado e ativa
      if (data.user) {
        await supabase
          .from('perfis')
          .update({ perfil: newUser.perfil, ativo: true })
          .eq('id', data.user.id);
      }

      toast.success('Usuário criado com sucesso!');
      setNewUser({ nome: '', email: '', password: '', perfil: 'usuario' });
      fetchAdminData();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar usuário.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Configurações</h1>
          <p className="text-[#F8F9FA]/60">Gerencie sua conta e permissões do sistema.</p>
        </header>

        <Tabs defaultValue="perfil" className="space-y-8">
          <TabsList className="bg-[#0B1221] border border-[#2D6A4F]/20 p-1 rounded-xl">
            <TabsTrigger value="perfil" className="data-[state=active]:bg-[#1B4332] data-[state=active]:text-[#F8F9FA] rounded-lg px-6">
              Meu Perfil
            </TabsTrigger>
            {profile?.perfil === 'admin' && (
              <TabsTrigger value="admin" className="data-[state=active]:bg-[#1B4332] data-[state=active]:text-[#F8F9FA] rounded-lg px-6">
                Administração
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="perfil" className="space-y-6">
            <GovCard title="Dados Pessoais" icon={<User className="w-5 h-5" />}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs text-[#F8F9FA]/40">Nome Completo</label>
                  <p className="text-[#F8F9FA] font-medium">{profile?.nome}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#F8F9FA]/40">E-mail Institucional</label>
                  <p className="text-[#F8F9FA] font-medium">{profile?.email}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#F8F9FA]/40">Nível de Acesso</label>
                  <span className="inline-block px-2 py-1 rounded bg-[#D4A017]/10 text-[#D4A017] text-[10px] font-bold uppercase">
                    {profile?.perfil}
                  </span>
                </div>
              </div>
            </GovCard>
          </TabsContent>

          {profile?.perfil === 'admin' && (
            <TabsContent value="admin" className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Criar Usuário */}
                <GovCard title="Novo Operador" icon={<UserPlus className="w-5 h-5" />}>
                  <form onSubmit={handleCreateUser} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs text-[#F8F9FA]/60">Nome</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2D6A4F]" />
                        <input
                          type="text"
                          required
                          value={newUser.nome}
                          onChange={e => setNewUser({...newUser, nome: e.target.value})}
                          className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2 pl-10 pr-4 text-[#F8F9FA] text-sm focus:outline-none focus:border-[#D4A017]"
                          placeholder="Nome do servidor"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-[#F8F9FA]/60">E-mail</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2D6A4F]" />
                        <input
                          type="email"
                          required
                          value={newUser.email}
                          onChange={e => setNewUser({...newUser, email: e.target.value})}
                          className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2 pl-10 pr-4 text-[#F8F9FA] text-sm focus:outline-none focus:border-[#D4A017]"
                          placeholder="institucional@go.gov.br"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-[#F8F9FA]/60">Senha Inicial</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2D6A4F]" />
                        <input
                          type="password"
                          required
                          value={newUser.password}
                          onChange={e => setNewUser({...newUser, password: e.target.value})}
                          className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2 pl-10 pr-4 text-[#F8F9FA] text-sm focus:outline-none focus:border-[#D4A017]"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-[#F8F9FA]/60">Perfil</label>
                      <select
                        value={newUser.perfil}
                        onChange={e => setNewUser({...newUser, perfil: e.target.value as any})}
                        className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2 px-3 text-[#F8F9FA] text-sm focus:outline-none focus:border-[#D4A017]"
                      >
                        <option value="usuario">Usuário Comum</option>
                        <option value="admin">Administrador</option>
                      </select>
                    </div>
                    <GovButton type="submit" className="w-full" isLoading={loading}>
                      Criar Acesso
                    </GovButton>
                  </form>
                </GovCard>

                {/* Gestão de Acessos */}
                <GovCard title="Controle de Assistentes" icon={<ShieldCheck className="w-5 h-5" />}>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs text-[#F8F9FA]/60">Selecione o Usuário</label>
                      <select
                        onChange={e => fetchUserPermissions(e.target.value)}
                        className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2 px-3 text-[#F8F9FA] text-sm focus:outline-none focus:border-[#D4A017]"
                      >
                        <option value="">Escolha um servidor...</option>
                        {users.map(u => (
                          <option key={u.id} value={u.id}>{u.nome} ({u.email})</option>
                        ))}
                      </select>
                    </div>

                    {selectedUser && (
                      <div className="space-y-3 pt-4 border-t border-[#2D6A4F]/20">
                        <p className="text-xs font-bold text-[#D4A017] uppercase tracking-wider">Assistentes Disponíveis</p>
                        <div className="grid grid-cols-1 gap-2">
                          {assistants.map(ast => {
                            const isAllowed = userPermissions.includes(ast.id);
                            return (
                              <button
                                key={ast.id}
                                onClick={() => togglePermission(ast.id)}
                                className={cn(
                                  "flex items-center justify-between p-3 rounded-xl border transition-all",
                                  isAllowed 
                                    ? "bg-[#1B4332]/40 border-[#D4A017]/50 text-[#F8F9FA]" 
                                    : "bg-[#0B1221]/40 border-[#2D6A4F]/20 text-[#F8F9FA]/40 hover:border-[#2D6A4F]/60"
                                )}
                              >
                                <div className="flex items-center gap-3">
                                  <Bot className={cn("w-4 h-4", isAllowed ? "text-[#D4A017]" : "text-[#F8F9FA]/20")} />
                                  <span className="text-sm font-medium">{ast.nome}</span>
                                </div>
                                {isAllowed && <Check className="w-4 h-4 text-[#D4A017]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </GovCard>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
};

export default Settings;