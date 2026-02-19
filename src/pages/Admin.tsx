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
  Settings,
  History,
  Plus,
  Edit2,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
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
        supabase.from('gov_ai.perfis').select('*').order('created_at', { ascending: false }),
        supabase.from('gov_ai.assistentes').select('*'),
        supabase.from('gov_ai.conversas').select('id', { count: 'exact' }),
        supabase.from('gov_ai.mensagens').select('id', { count: 'exact' })
      ]);

      if (usersRes.data) setUsers(usersRes.data);
      if (assistantsRes.data) setAssistants(assistantsRes.data);
      
      setStats({
        totalUsers: usersRes.data?.length || 0,
        activeUsers: usersRes.data?.filter(u => u.ativo).length || 0,
        totalConversations: convsRes.count || 0,
        totalMessages: msgsRes.count || 0,
        estimatedCost: (msgsRes.count || 0) * 0.002 // Simulação de custo
      });
    } catch (error) {
      toast.error('Erro ao carregar dados administrativos.');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('gov_ai.perfis')
      .update({ ativo: !currentStatus })
      .eq('id', userId);

    if (error) {
      toast.error('Erro ao atualizar status do usuário.');
    } else {
      toast.success('Status atualizado com sucesso.');
      fetchData();
    }
  };

  const promoteToAdmin = async (userId: string) => {
    const { error } = await supabase
      .from('gov_ai.perfis')
      .update({ perfil: 'admin' })
      .eq('id', userId);

    if (error) {
      toast.error('Erro ao promover usuário.');
    } else {
      toast.success('Usuário promovido a administrador.');
      fetchData();
    }
  };

  if (profile?.perfil !== 'admin') {
    return (
      <div className="h-screen flex items-center justify-center bg-[#1C1C1E] text-[#F8F9FA]">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Acesso Negado</h1>
          <p className="text-[#F8F9FA]/60">Você não tem permissão para acessar esta área.</p>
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
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-[#F8F9FA]/40 font-bold uppercase">Status do Sistema</p>
              <div className="flex items-center gap-2 text-green-500 font-bold">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                OPERACIONAL
              </div>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <GovCard title="Usuários Ativos" icon={<Users className="w-5 h-5" />}>
            <div className="flex items-end justify-between">
              <span className="text-4xl font-bold">{stats.activeUsers}</span>
              <span className="text-xs text-green-500 font-bold">/ {stats.totalUsers} total</span>
            </div>
          </GovCard>
          <GovCard title="Conversas" icon={<MessageSquare className="w-5 h-5" />}>
            <div className="flex items-end justify-between">
              <span className="text-4xl font-bold">{stats.totalConversations}</span>
              <span className="text-xs text-[#D4A017] font-bold">+12% hoje</span>
            </div>
          </GovCard>
          <GovCard title="Mensagens" icon={<TrendingUp className="w-5 h-5" />}>
            <div className="flex items-end justify-between">
              <span className="text-4xl font-bold">{stats.totalMessages}</span>
              <span className="text-xs text-[#D4A017] font-bold">Média 4.2/conv</span>
            </div>
          </GovCard>
          <GovCard title="Custo Estimado" icon={<DollarSign className="w-5 h-5" />}>
            <div className="flex items-end justify-between">
              <span className="text-4xl font-bold">${stats.estimatedCost.toFixed(2)}</span>
              <span className="text-xs text-[#F8F9FA]/40 font-bold">USD / Mês</span>
            </div>
          </GovCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Gestão de Usuários */}
          <div className="lg:col-span-2 space-y-6">
            <GovCard title="Gestão de Usuários" subtitle="Aprovação e controle de acesso">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs font-bold text-[#F8F9FA]/40 uppercase tracking-wider border-b border-[#2D6A4F]/20">
                      <th className="pb-4 px-2">Usuário</th>
                      <th className="pb-4 px-2">Perfil</th>
                      <th className="pb-4 px-2">Status</th>
                      <th className="pb-4 px-2 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2D6A4F]/10">
                    {users.map((user) => (
                      <tr key={user.id} className="text-sm group hover:bg-[#F8F9FA]/5 transition-colors">
                        <td className="py-4 px-2">
                          <div className="font-bold">{user.nome}</div>
                          <div className="text-xs text-[#F8F9FA]/40">{user.email}</div>
                        </td>
                        <td className="py-4 px-2">
                          <span className={cn(
                            "px-2 py-1 rounded text-[10px] font-bold uppercase",
                            user.perfil === 'admin' ? "bg-[#D4A017]/20 text-[#D4A017]" : "bg-[#2D6A4F]/20 text-[#2D6A4F]"
                          )}>
                            {user.perfil}
                          </span>
                        </td>
                        <td className="py-4 px-2">
                          <div className="flex items-center gap-2">
                            {user.ativo ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-500" />
                            )}
                            <span className={user.ativo ? "text-green-500" : "text-red-500"}>
                              {user.ativo ? 'Ativo' : 'Inativo'}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-2 text-right space-x-2">
                          <GovButton 
                            size="sm" 
                            variant={user.ativo ? 'danger' : 'primary'}
                            onClick={() => toggleUserStatus(user.id, user.ativo)}
                          >
                            {user.ativo ? 'Desativar' : 'Ativar'}
                          </GovButton>
                          {user.perfil !== 'admin' && (
                            <GovButton size="sm" variant="outline" onClick={() => promoteToAdmin(user.id)}>
                              Promover
                            </GovButton>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GovCard>
          </div>

          {/* Gestão de Assistentes */}
          <div className="space-y-6">
            <GovCard 
              title="Assistentes" 
              subtitle="Configuração de IAs"
              icon={<GovButton size="sm" variant="outline" className="p-2"><Plus className="w-4 h-4" /></GovButton>}
            >
              <div className="space-y-4">
                {assistants.map((ast) => (
                  <div key={ast.id} className="p-4 rounded-xl bg-[#1A2F5A]/20 border border-[#2D6A4F]/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#1B4332] flex items-center justify-center">
                        <Shield className="w-5 h-5 text-[#D4A017]" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">{ast.nome}</h4>
                        <p className="text-[10px] text-[#F8F9FA]/40 truncate w-32">{ast.descricao}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 hover:text-[#D4A017] transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button className="p-2 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </GovCard>

            <GovCard title="Logs de Auditoria" icon={<History className="w-5 h-5" />}>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="text-xs border-l-2 border-[#D4A017] pl-3 py-1">
                    <p className="font-bold text-[#F8F9FA]/80">Acesso ao sistema</p>
                    <p className="text-[#F8F9FA]/40">Usuário: Admin Principal</p>
                    <p className="text-[10px] text-[#D4A017] mt-1">{format(new Date(), "HH:mm:ss 'em' dd/MM", { locale: ptBR })}</p>
                  </div>
                ))}
                <GovButton variant="ghost" size="sm" className="w-full text-[10px] uppercase tracking-widest">Ver todos os logs</GovButton>
              </div>
            </GovCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;