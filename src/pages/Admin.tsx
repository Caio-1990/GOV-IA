"use client";

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { supabase, type Profile } from '@/lib/supabase';
import { GovCard } from '@/components/ui/GovCard';
import { GovButton } from '@/components/ui/GovButton';
import { Users, ShieldAlert, FileSearch, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const Admin = () => {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('gov_ai.perfis')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setUsers(data || []);
    setLoading(false);
  };

  const toggleStatus = async (id: string, current: boolean) => {
    const { error } = await supabase.from('gov_ai.perfis').update({ ativo: !current }).eq('id', id);
    if (!error) {
      toast.success('Status atualizado.');
      fetchUsers();
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Administração Centralizada</h1>
          <p className="text-[#F8F9FA]/60">Controle de acesso, auditoria e conformidade administrativa.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <GovCard title="Gestão de Usuários e Permissões" icon={<Users className="w-5 h-5" />}>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-widest text-[#F8F9FA]/40 border-b border-[#2D6A4F]/20">
                      <th className="pb-4">Servidor</th>
                      <th className="pb-4">Perfil</th>
                      <th className="pb-4">Status</th>
                      <th className="pb-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2D6A4F]/10">
                    {users.map((user) => (
                      <tr key={user.id} className="text-sm">
                        <td className="py-4">
                          <p className="font-bold text-[#F8F9FA]">{user.nome_completo}</p>
                          <p className="text-xs text-[#F8F9FA]/40">{user.email}</p>
                        </td>
                        <td className="py-4">
                          <span
                            className={cn(
                              'px-2 py-1 rounded-md text-[10px] font-bold uppercase',
                              user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400',
                            )}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            {user.ativo ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-500" />
                            )}
                            <span className={user.ativo ? 'text-green-500' : 'text-red-500'}>
                              {user.ativo ? 'Ativo' : 'Inativo'}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 text-right">
                          <GovButton
                            size="sm"
                            variant={user.ativo ? 'danger' : 'primary'}
                            onClick={() => toggleStatus(user.id, user.ativo)}
                          >
                            {user.ativo ? 'Bloquear' : 'Ativar'}
                          </GovButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GovCard>
          </div>

          <div className="space-y-8">
            <GovCard title="Logs de Auditoria" icon={<FileSearch className="w-5 h-5" />}>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#1A2F5A]/10 border border-[#2D6A4F]/10 text-[11px]">
                    <p className="text-[#F8F9FA]/80 mb-1">Consulta realizada no Assistente Jurídico</p>
                    <div className="flex justify-between text-[#F8F9FA]/40">
                      <span>ID: 8293...</span>
                      <span>10/10/2023 14:20</span>
                    </div>
                  </div>
                ))}
                <GovButton variant="secondary" className="w-full text-xs">
                  Exportar Relatório Completo
                </GovButton>
              </div>
            </GovCard>

            <GovCard title="Alertas de Segurança" icon={<ShieldAlert className="w-5 h-5" />}>
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                <p className="text-xs text-red-400 font-bold">Nenhum incidente detectado</p>
                <p className="text-[10px] text-red-400/60 mt-1">Monitoramento em tempo real ativo.</p>
              </div>
            </GovCard>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Admin;