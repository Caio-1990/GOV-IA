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
  if (!details) {
    return null;
  }

  const tryParse = (value: string) => {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  };

  const normalized = details.trim();
  let parsedValue: unknown = tryParse(normalized);

  if (typeof parsedValue === 'string') {
    parsedValue = tryParse(parsedValue) ?? parsedValue;
  }

  if (typeof parsedValue === 'object' && parsedValue !== null) {
    if (typeof (parsedValue as Record<string, unknown>).mensagem === 'string') {
      return (parsedValue as Record<string, string>).mensagem;
    }

    const values = Object.values(parsedValue as Record<string, unknown>)
      .filter((value) => typeof value === 'string')
      .join(' • ')
      .trim();

    if (values) {
      return values;
    }
  }

  if (typeof parsedValue === 'string') {
    return parsedValue;
  }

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

  const tryFetchLogsVariants = async (userId: string) => {
    // Try without schema, then gov_ai, then public
    const variants: Array<string | null> = [null, 'gov_ai', 'public'];

    for (const schema of variants) {
      try {
        const client = schema ? (supabase as any).schema(schema) : supabase;
        const { data, error } = await client
          .from('logs_auditoria')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(10);

        if (error) {
          // try next variant
          console.warn(`logs_auditoria query failed on ${schema ?? 'default'}:`, error);
          continue;
        }

        // If we get here, return whatever data (could be empty array)
        return data ?? [];
      } catch (err) {
        console.warn(`Exception querying logs_auditoria on ${schema ?? 'default'}:`, err);
        continue;
      }
    }

    return [];
  };

  const fetchDashboardData = async (userId: string) => {
    setLoading(true);

    // 1) Fetch recent conversations (used also to compute tokens)
    let conversationIds: string[] = [];
    try {
      const { data: conversas, error: conversasError } = await (supabase as any)
        .schema('gov_ai')
        .from('conversas')
        .select('id, titulo, created_at, assistente_id, assistentes ( nome )')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5);

      if (conversasError) {
        console.warn('Erro ao buscar conversas:', conversasError);
        setRecentActivity([]);
      } else {
        setRecentActivity(conversas || []);
        conversationIds = (conversas || []).map((c: any) => c.id).filter(Boolean);
        // update totalConversas from conversas length if vw not available
        setStats((prev) => ({ ...prev, totalConversas: Math.max(prev.totalConversas, (conversas || []).length) }));
      }
    } catch (err) {
      console.error('Exception fetching conversas:', err);
      setRecentActivity([]);
    }

    // 2) Compute tokens by summing mensagens.tokens_total for these conversa_ids
    try {
      if (conversationIds.length > 0) {
        // PostgREST supports aggregate functions like sum(...)
        const { data: sumData, error: sumError } = await (supabase as any)
          .schema('gov_ai')
          .from('mensagens')
          .select('sum(tokens_total)')
          .in('conversa_id', conversationIds)
          .single();

        if (sumError) {
          console.warn('Erro ao agregar tokens em mensagens:', sumError);
        } else if (sumData) {
          // The returned object has a single key with the aggregate result
          const firstVal = sumData[Object.keys(sumData)[0]];
          const parsed = Number(firstVal ?? 0);
          setStats((prev) => ({ ...prev, totalTokens: Number.isFinite(parsed) ? parsed : 0 }));
        } else {
          setStats((prev) => ({ ...prev, totalTokens: 0 }));
        }
      } else {
        // No conversations yet — tokens = 0
        setStats((prev) => ({ ...prev, totalTokens: 0 }));
      }
    } catch (err) {
      console.warn('Exception computing tokens:', err);
      setStats((prev) => ({ ...prev, totalTokens: 0 }));
    }

    // 3) Attempt to populate messages count (simple best-effort)
    try {
      // Count mensagens for these conversations
      if (conversationIds.length > 0) {
        const { data: msgCountData, error: msgCountError } = await (supabase as any)
          .schema('gov_ai')
          .from('mensagens')
          .select('id', { count: 'exact', head: false })
          .in('conversa_id', conversationIds);

        if (!msgCountError && Array.isArray(msgCountData)) {
          // Supabase returns array of rows; we have limited to these conversa_ids, so sum lengths
          setStats((prev) => ({ ...prev, totalMensagens: msgCountData.length }));
        } else if (msgCountError) {
          console.warn('Erro ao contar mensagens:', msgCountError);
        }
      } else {
        setStats((prev) => ({ ...prev, totalMensagens: 0 }));
      }
    } catch (err) {
      console.warn('Exception counting messages:', err);
      setStats((prev) => ({ ...prev, totalMensagens: 0 }));
    }

    // 4) Fetch audit logs by trying multiple variants (default/gov_ai/public)
    try {
      const logs = await tryFetchLogsVariants(userId);
      if (!logs || logs.length === 0) {
        console.info('Nenhum log de auditoria encontrado para o usuário.');
      }
      setAuditLogs(logs || []);
    } catch (err) {
      console.error('Erro ao buscar logs de auditoria:', err);
      setAuditLogs([]);
    }

    setLoading(false);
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
                          <p className="text-xs text-[#F8F9FA]/40">
                            {formatDateTime(conv.created_at)} • {conv.assistentes?.nome}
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
                    auditLogs.map((log) => {
                      const logMessage = parseLogDetails(log.detalhes);
                      return (
                        <div
                          key={log.id}
                          className="flex items-center justify-between p-3 border-b border-[#2D6A4F]/10 last:border-none"
                        >
                          <div className="flex-1 flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-[#F8F9FA] font-bold uppercase tracking-wider">
                                {(log.acao ?? '').replace(/_/g, ' ')}
                              </span>
                              {log.modelo && (
                                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#D4A017]/10 text-[#D4A017] text-[9px] font-bold">
                                  <Cpu className="w-2 h-2" />
                                  {String(log.modelo).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#F8F9FA]/40 truncate max-w-[280px]">
                              {log.tokens_utilizados ? `${log.tokens_utilizados} tokens • ` : ''}
                              {logMessage ?? log.detalhes ?? 'Detalhes indisponíveis'}
                            </p>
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