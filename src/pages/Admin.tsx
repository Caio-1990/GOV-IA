import React, { useState, useEffect } from 'react';
import { supabase, type Profile, type Assistant } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { GovCard } from '@/components/ui/GovCard';
import { GovButton } from '@/components/ui/GovButton';
import {
  Users,
  MessageSquare,
  TrendingUp,
  DollarSign,
  Shield,
  CheckCircle,
  XCircle,
  Plus,
  Edit2,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const Admin = () => {
  const { profile } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalConversations: 0,
    totalMessages: 0,
    estimatedCost: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.perfil === 'admin') {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, assistantsRes, convsRes, msgsRes] = await Promise.all([
        supabase.schema('gov_ai').from('perfis').select('*').order('created_at', { ascending: false }),
        supabase.schema('gov_ai').from('assistentes').select('*'),
        supabase.schema('gov_ai').from('conversas').select('id', { count: 'exact' }),
        supabase.schema('gov_ai').from('mensagens').select('id', { count: 'exact' })
      ]);

      if (usersRes.data) setUsers(usersRes.data as Profile[]);
      if (assistantsRes.data) setAssistants(assistantsRes.data as Assistant[]);
      
      setStats({
        totalUsers: usersRes.data?.length || 0,
        activeUsers: usersRes.data?.filter(u => u.ativo).length || 0,
        totalConversations: convsRes.count || 0,
        totalMessages: msgsRes.count || 0,
        estimatedCost: (msgsRes.count || 0) * 0.002
      });
    } catch (error) {
      toast.error('Erro ao carregar dados administrativos.');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .schema('gov_ai')
      .from('perfis')
      .update({ ativo: !currentStatus })
      .eq('id', userId);

    if (error) {
      toast.error('Erro ao atualizar status do usuário.');
    } else {
      toast.success('Status atualizado com sucesso.');
      fetchData();
    }
  };

  if (profile?.perfil !== 'admin') {
    return (
      <div className="h-screen flex items-center justify-center bg-[#1C1C1E] text-[#F8F9FA]">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Acesso Negado</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-[#F8F9FA] p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-sora font-bold">Painel de Controle</h1>
            <p className="text-[#F8F9FA]/60">Gestão estratégica do sistema Gov IA</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <GovCard title="Usuários Ativos" icon={<Users className="w-5 h-5" />}>
            <span className="text-4xl font-bold">{stats.activeUsers}</span>
          </GovCard>
          <GovCard title="Conversas" icon={<MessageSquare className="w-5 h-5" />}>
            <span className="text-4xl font-bold">{stats.totalConversations}</span>
          </GovCard>
          <GovCard title="Mensagens" icon={<TrendingUp className="w-5 h-5" />}>
            <span className="text-4xl font-bold">{stats.totalMessages}</span>
          </GovCard>
          <GovCard title="Custo Estimado" icon={<DollarSign className="w-5 h-5" />}>
            <span className="text-4xl font-bold">${stats.estimatedCost.toFixed(2)}</span>
          </GovCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <GovCard title="Gestão de Usuários">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs font-bold text-[#F8F9FA]/40 uppercase border-b border-[#2D6A4F]/20">
                    <th className="pb-4">Usuário</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D6A4F]/10">
                  {users.map((user) => (
                    <tr key={user.id} className="text-sm">
                      <td className="py-4">
                        <div className="font-bold">{user.nome}</div>
                        <div className="text-xs text-[#F8F9FA]/40">{user.email}</div>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          {user.ativo ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-500" />}
                          <span>{user.ativo ? 'Ativo' : 'Inativo'}</span>
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        <GovButton size="sm" variant={user.ativo ? 'danger' : 'primary'} onClick={() => toggleUserStatus(user.id, user.ativo)}>
                          {user.ativo ? 'Desativar' : 'Ativar'}
                        </GovButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </GovCard>
          </div>

          <div>
            <GovCard title="Assistentes" icon={<Plus className="w-4 h-4" />}>
              <div className="space-y-4">
                {assistants.map((ast) => (
                  <div key={ast.id} className="p-4 rounded-xl bg-[#1A2F5A]/20 border border-[#2D6A4F]/20 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm">{ast.nome}</h4>
                      <p className="text-[10px] text-[#F8F9FA]/40">{ast.descricao}</p>
                    </div>
                    <div className="flex gap-2">
                      <Edit2 className="w-4 h-4 cursor-pointer" />
                      <Trash2 className="w-4 h-4 cursor-pointer text-red-500" />
                    </div>
                  </div>
                ))}
              </div>
            </GovCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;