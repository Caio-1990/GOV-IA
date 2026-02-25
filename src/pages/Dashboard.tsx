"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { 
  MessageSquare, 
  Clock, 
  FileText, 
  Zap,
  Activity,
  Cpu
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Dashboard = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalConversas: 0,
    totalMensagens: 0,
    totalTokens: 0
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchDashboardData();
    }
  }, [profile]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Buscar estatísticas básicas da view de consumo
      const { data: consumoData } = await (supabase as any)
        .schema('gov_ai')
        .from('vw_consumo_usuarios')
        .select('*')
        .eq('id', profile?.id)
        .single();

      // 2. Buscar soma direta de tokens da tabela mensagens
      const { data: mensagensTokens } = await (supabase as any)
        .schema('gov_ai')
        .from('mensagens')
        .select('tokens_total, conversas!inner(user_id)')
        .eq('conversas.user_id', profile?.id);

      const totalTokensCalculado = mensagensTokens?.reduce((acc: number, msg: any) => acc + (Number(msg.tokens_total) || 0), 0) || 0;

      if (consumoData) {
        setStats({
          totalConversas: Number(consumoData.total_conversas || 0),
          totalMensagens: Number(consumoData.total_mensagens || 0),
          totalTokens: totalTokensCalculado
        });
      }

      // 3. Buscar conversas recentes
      const { data: conversas } = await (supabase as any)
        .schema('gov_ai')
        .from('conversas')
        .select('*, assistentes(nome)')
        .eq('user_id', profile?.id)
        .order('created_at', { ascending: false })
        .limit(5);
      
      setRecentActivity(conversas || []);

      // 4. Buscar logs de auditoria com as novas colunas
      const { data: logs } = await (supabase as any)
        .schema('gov_ai')
        .from('logs_auditoria')
        .select('*')
        .eq('user_id', profile?.id)
        .order('created_at', { ascending: false })
        .limit(10);
      
      setAuditLogs(logs || []);

    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Dashboard Institucional</h1>
          <p className="text-[#F8F9FA]/60">Bem-vindo, {profile?.nome}. Aqui está o resumo da sua atividade.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <GovCard title="Total de Conversas" icon={<MessageSquare className="w-5 h-5" />}>
            <span className="text-4xl font-bold text-[#F8F9FA]">{stats.totalConversas}</span>
            <p className="text-xs text-[#F8F9FA]/40 mt-2">Sessões iniciadas</p>
          </GovCard>
          <GovCard title="Mensagens Trocadas" icon={<Activity className="w-5 h-5" />}>
            <span className="text-4xl font-bold text-[#F8F9FA]">{stats.totalMensagens}</span>
            <p className="text-xs text-[#F8F9FA]/40 mt-2">Interações com a IA</p>
          </GovCard>
          <GovCard title="Tokens Processados" icon={<Zap className="w-5 h-5" />}>
            <span className="text-4xl font-bold text-[#F8F9FA]">{stats.totalTokens.toLocaleString()}</span>
            <p className="text-xs text-[#F8F9FA]/40 mt-2">Soma de tokens_total</p>
          </GovCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GovCard title="Conversas Recentes">
            <div className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.map((conv) => (
                  <div key={conv.id} className="flex items-center gap-4 p-3 rounded-xl bg-[#1A2F5A]/10 border border-[#2D6A4F]/10">
                    <div className="w-10 h-10 rounded-lg bg-[#1B4332] flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-[#D4A017]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#F8F9FA] truncate">{conv.titulo || 'Nova Conversa'}</p>
                      <p className="text-xs text-[#F8F9FA]/40">
                        {format(new Date(conv.created_at), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })} • {conv.assistentes?.nome}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#F8F9FA]/40 text-center py-4">Nenhuma atividade registrada.</p>
              )}
            </div>
          </GovCard>
          
          <GovCard title="Logs de Auditoria">
            <div className="space-y-4">
              {auditLogs.length > 0 ? (
                auditLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 border-b border-[#2D6A4F]/10">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#F8F9FA] font-bold uppercase tracking-wider">{log.acao.replace('_', ' ')}</span>
                        {log.modelo && (
                          <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#D4A017]/10 text-[#D4A017] text-[9px] font-bold">
                            <Cpu className="w-2 h-2" /> {log.modelo.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#F8F9FA]/40 truncate max-w-[250px]">
                        {log.tokens_utilizados ? `${log.tokens_utilizados} tokens • ` : ''}
                        {log.user_agent?.substring(0, 40)}...
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#D4A017] whitespace-nowrap">
                      {format(new Date(log.created_at), "HH:mm:ss")}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#F8F9FA]/40 text-center py-4">Nenhum log disponível.</p>
              )}
            </div>
          </GovCard>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;