"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { MessageSquare, Activity, Zap, Cpu } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';

const parseLogDetails = (details?: string) => {
  if (!details) return null;

  const tryParse = (value: string) => {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  };

  const normalized = details.trim();
  let parsed: unknown = tryParse(normalized);

  if (typeof parsed === 'string') {
    parsed = tryParse(parsed) ?? parsed;
  }

  if (typeof parsed === 'object' && parsed !== null) {
    const obj = parsed as Record<string, any>;
    if (typeof obj.mensagem === 'string') return obj.mensagem;
    const values = Object.values(obj)
      .filter((v) => typeof v === 'string')
      .join(' • ')
      .trim();
    if (values) return values;
  }

  if (typeof parsed === 'string') return parsed;
  return normalized;
};

const Dashboard = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalConversas: 0,
    totalMensagens: 0,
    totalTokens: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.id) {
      fetchDashboardData(profile.id);
    }
  }, [profile?.id]);

  const fetchAuditLogs = async (userId: string) => {
    try {
      const { data, error } = await (supabase as any)
        .schema('gov_ai')
        .from('logs_auditoria')
        .select('*, perfis!fk_logs_perfis(nome), assistentes!fk_logs_assistentes(nome)')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        // Silent handling when table not found (PGRST205)
        const message = String(error?.message || error);
        if (error?.code === 'PGRST205' || message.includes('PGRST205') || /not found/i.test(message)) {
          return [];
        }

        // For other errors, log and return empty array
        console.error('Erro buscando logs_auditoria:', error);
        return [];
      }

      return data ?? [];
    } catch (err) {
      // Any unexpected exception — do not throw, return empty logs
      console.error('Exception buscando logs_auditoria:', err);
      return [];
    }
  };

  const fetchDashboardData = async (userId: string) => {
    setLoading(true);

    try {
      // Use the SECURITY DEFINER RPC you created to read the vw_consumo_usuarios row for the authenticated user.
      // The RPC may return an array (setof) or a single object; normalize both cases.
      try {
        const { data: rpcData, error: rpcError } = await supabase.rpc('get_my_vw_consumo_usuarios');

        if (rpcError) {
          console.error('Erro ao chamar RPC get_my_vw_consumo_usuarios:', rpcError);
          // If RPC fails, fall back to zeros (do not throw)
          setStats({ totalConversas: 0, totalMensagens: 0, totalTokens: 0 });
        } else {
          const row = Array.isArray(rpcData) ? rpcData[0] ?? null : (rpcData ?? null);
          if (row) {
            setStats({
              totalConversas: Number(row.total_conversas || 0),
              totalMensagens: Number(row.total_mensagens || 0),
              totalTokens: Number(row.total_tokens || 0),
            });
          } else {
            setStats({ totalConversas: 0, totalMensagens: 0, totalTokens: 0 });
          }
        }
      } catch (err) {
        console.error('Exception ao obter consumo via RPC:', err);
        setStats({ totalConversas: 0, totalMensagens: 0, totalTokens: 0 });
      }

      // Recent conversations - read normally from gov_ai.conversas for display
      try {
        const { data: conversas, error: conversasError } = await (supabase as any)
          .schema('gov_ai')
          .from('conversas')
          .select('id, titulo, created_at, assistente_id, assistentes ( nome )')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(5);

        if (conversasError) {
          console.error('Erro ao buscar conversas:', conversasError);
          setRecentActivity([]);
        } else {
          setRecentActivity(conversas || []);
        }
      } catch (err) {
        console.error('Exception buscando conversas:', err);
        setRecentActivity([]);
      }

      // Logs: use fetchAuditLogs which silently returns [] for table-not-found
      const logs = await fetchAuditLogs(userId);
      setAuditLogs(logs || []);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
      toast.error('Não foi possível carregar todos os dados do dashboard.');
      // ensure UI still renders
      setStats({ totalConversas: 0, totalMensagens: 0, totalTokens: 0 });
      setRecentActivity([]);
      setAuditLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (value?: string) => {
    if (!value) return '-';
    try {
      return format(new Date(value), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR });
    } catch {
      return '-';
    }
  };

  const formatLogTime = (value?: string) => {
    if (!value) return '--:--:--';
    try {
      return format(new Date(value), 'HH:mm:ss');
    } catch {
      return '--:--:--';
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

        {loading ? (
          <div className="text-[#F8F9FA]/40 text-sm">Carregando dados...</div>
        ) : (
          <>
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
                <p className="text-xs text-[#F8F9FA]/40 mt-2">Volume total</p>
              </GovCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <GovCard title="Conversas Recentes">
                <div className="space-y-4">
                  {recentActivity.length > 0 ? (
                    recentActivity.map((conv) => (
                      <div
                        key={conv.id}
                        className="flex items-center gap-4 p-3 rounded-xl bg-[#1A2F5A]/10 border border-[#2D6A4F]/10"
                      >
                        <div className="w-10 h-10 rounded-lg bg-[#1B4332] flex items-center justify-center">
                          <MessageSquare className="w-5 h-5 text-[#D4A017]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[#F8F9FA] truncate">{conv.titulo || 'Nova Conversa'}</p>
                          <p className="text-xs text-[#F8F9FA]/40">{formatDateTime(conv.created_at)} • {conv.assistentes?.nome}</p>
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
                    auditLogs.map((log) => {
                      const logMessage = parseLogDetails(log.detalhes);
                      return (
                        <div key={log.id} className="flex items-center justify-between p-3 border-b border-[#2D6A4F]/10 last:border-none">
                          <div className="flex-1 flex flex-col gap-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs text-[#F8F9FA] font-bold uppercase tracking-wider">{(log.acao ?? '').replace(/_/g, ' ')}</span>

                              {log.perfis?.nome && (
                                <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#1A2F5A] text-[#F8F9FA]/70 text-[10px] font-bold">
                                  👤 {log.perfis.nome}
                                </span>
                              )}

                              {log.assistentes?.nome && (
                                <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#0B1221]/20 text-[#F8F9FA]/70 text-[10px] font-bold">
                                  🤖 {log.assistentes.nome}
                                </span>
                              )}

                              {log.modelo && (
                                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#D4A017]/10 text-[#D4A017] text-[9px] font-bold">
                                  <Cpu className="w-2 h-2" />
                                  {String(log.modelo).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#F8F9FA]/40 truncate max-w-[280px]">{log.tokens_utilizados ? `${log.tokens_utilizados} tokens • ` : ''}{logMessage ?? log.detalhes ?? 'Detalhes indisponíveis'}</p>
                          </div>
                          <span className="text-[10px] font-mono text-[#D4A017] whitespace-nowrap">{formatLogTime(log.created_at)}</span>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-[#F8F9FA]/40 text-center py-4">Nenhum log disponível.</p>
                  )}
                </div>
              </GovCard>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;