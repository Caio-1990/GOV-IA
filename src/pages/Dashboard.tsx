"use client";

import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { MessageSquare, Activity, Zap, Cpu, ShieldCheck, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { isSuporteUser } from '@/lib/interno';

const parseLogDetails = (details?: string | Record<string, unknown>) => {
  if (details == null) return null;

  const tryParse = (value: string) => {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  };

  if (typeof details === 'object' && details !== null) {
    const obj = details as Record<string, any>;
    if (typeof obj.mensagem === 'string') return obj.mensagem;
    const values = Object.values(obj)
      .filter((v) => typeof v === 'string')
      .join(' • ')
      .trim();
    if (values) return values;
    return JSON.stringify(obj);
  }

  const normalized = String(details).trim();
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
  const { user, profile, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    totalConversas: 0,
    totalMensagens: 0,
    totalTokens: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lgpdConsent, setLgpdConsent] = useState<any | null>(null);
  const [lgpdRequests, setLgpdRequests] = useState<any[]>([]);
  const [retentionConfig, setRetentionConfig] = useState<any[]>([]);

  const fetchAuditLogs = async (userId: string) => {
    try {
      let query = (supabase as any)
        .schema('gov_ai')
        .from('logs_auditoria')
        .select('*, perfis!fk_logs_perfis(nome), assistentes!fk_logs_assistentes(nome)')
        .order('created_at', { ascending: false })
        .limit(10);

      // Usuário comum só enxerga os próprios logs; admin vê todos
      if (profile?.perfil !== 'admin') {
        query = query.eq('user_id', userId);
      }

      const { data, error } = await query;

      if (error) {
        const message = String(error?.message || error);
        if (error?.code === 'PGRST205' || message.includes('PGRST205') || /not found/i.test(message)) {
          return [];
        }

        console.error('Erro buscando logs_auditoria:', error);
        return [];
      }

      return data ?? [];
    } catch (err) {
      console.error('Exception buscando logs_auditoria:', err);
      return [];
    }
  };

  const fetchDashboardData = async (userId: string) => {
    setLoading(true);

    try {
      try {
        const { data: rpcData, error: rpcError } = await (supabase as any)
          .schema('gov_ai')
          .from('vw_consumo_usuarios')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (rpcError) {
          console.error('Erro ao consultar vw_consumo_usuarios:', rpcError);
          setStats({ totalConversas: 0, totalMensagens: 0, totalTokens: 0 });
        } else if (rpcData) {
          setStats({
            totalConversas: Number(rpcData.total_conversas || 0),
            totalMensagens: Number(rpcData.total_mensagens || 0),
            totalTokens: Number(rpcData.total_tokens || 0),
          });
        } else {
          setStats({ totalConversas: 0, totalMensagens: 0, totalTokens: 0 });
        }
      } catch (err) {
        console.error('Exception ao obter consumo via view:', err);
        setStats({ totalConversas: 0, totalMensagens: 0, totalTokens: 0 });
      }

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

      const logs = await fetchAuditLogs(userId);
      setAuditLogs(logs || []);

      // Visão geral de LGPD e privacidade
      try {
        const { data: consent, error: consentError } = await (supabase as any)
          .schema('gov_ai')
          .from('consentimentos_lgpd')
          .select('*')
          .eq('user_id', userId)
          .order('data_consentimento', { ascending: false })
          .limit(1);

        if (consentError) {
          console.error('Erro ao buscar consentimentos_lgpd:', consentError);
          setLgpdConsent(null);
        } else {
          setLgpdConsent(consent && consent.length > 0 ? consent[0] : null);
        }
      } catch (err) {
        console.error('Exception buscando consentimentos_lgpd:', err);
        setLgpdConsent(null);
      }

      try {
        let solicitacoesQuery = (supabase as any)
          .schema('gov_ai')
          .from('solicitacoes_lgpd')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5);

        // Usuário comum vê apenas suas próprias solicitações; admin vê visão institucional
        if (profile?.perfil !== 'admin') {
          solicitacoesQuery = solicitacoesQuery.eq('user_id', userId);
        }

        const { data: solicitacoes, error: solError } = await solicitacoesQuery;

        if (solError) {
          console.error('Erro ao buscar solicitacoes_lgpd:', solError);
          setLgpdRequests([]);
        } else {
          setLgpdRequests(solicitacoes || []);
        }
      } catch (err) {
        console.error('Exception buscando solicitacoes_lgpd:', err);
        setLgpdRequests([]);
      }

      try {
        const { data: retencao, error: retError } = await (supabase as any)
          .schema('gov_ai')
          .from('config_retencao')
          .select('*')
          .order('tipo_dado', { ascending: true });

        if (retError) {
          console.error('Erro ao buscar config_retencao:', retError);
          setRetentionConfig([]);
        } else {
          setRetentionConfig(retencao || []);
        }
      } catch (err) {
        console.error('Exception buscando config_retencao:', err);
        setRetentionConfig([]);
      }
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
      toast.error('Não foi possível carregar todos os dados do dashboard.');
      setStats({ totalConversas: 0, totalMensagens: 0, totalTokens: 0 });
      setRecentActivity([]);
      setAuditLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.id) {
      fetchDashboardData(profile.id);
    } else if (authLoading === false && !profile?.id) {
      setLoading(false);
    }
  }, [profile?.id, authLoading]);

  if (!authLoading && !user) {
    return <Navigate to="/" replace />;
  }
  if (!authLoading && user && isSuporteUser(profile?.email)) {
    return <Navigate to="/interno/chamados" replace />;
  }
  if (!authLoading && user && profile && profile.perfil !== 'admin' && !profile.acesso_dashboard) {
    return <Navigate to="/assistentes" replace />;
  }

  const formatDateTime = (value?: string) => {
    if (!value) return '-';
    try {
      return format(new Date(value), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR });
    } catch {
      return '-';
    }
  };

  const formatLogTime = (value?: string) => {
    if (!value) return '--';
    try {
      return format(new Date(value), "dd/MM/yyyy HH:mm", { locale: ptBR });
    } catch {
      return '--';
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <GovCard
                title="Consentimento LGPD"
                subtitle="Registro do seu aceite mais recente."
                icon={<ShieldCheck className="w-5 h-5" />}
              >
                {lgpdConsent ? (
                  <div className="space-y-1 text-sm text-[#F8F9FA]/80">
                    <p className="font-semibold">{lgpdConsent.tipo_consentimento}</p>
                    <p className="text-xs text-[#F8F9FA]/60">
                      Status:{' '}
                      <span className={lgpdConsent.consentido && !lgpdConsent.revogado ? 'text-[#2D6A4F]' : 'text-red-400'}>
                        {lgpdConsent.consentido && !lgpdConsent.revogado ? 'Ativo' : 'Revogado / não consentido'}
                      </span>
                    </p>
                    {lgpdConsent.data_consentimento && (
                      <p className="text-xs text-[#F8F9FA]/50">
                        Data do registro:{' '}
                        {format(new Date(lgpdConsent.data_consentimento), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </p>
                    )}
                    <p className="text-[11px] text-[#F8F9FA]/50">
                      Versão do termo: <span className="font-mono">{lgpdConsent.versao_termo}</span>
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-[#F8F9FA]/50">
                    Nenhum consentimento registrado ainda para este usuário.
                  </p>
                )}
              </GovCard>

              <GovCard
                title="Solicitações LGPD"
                subtitle="Últimas solicitações de acesso, exclusão ou revisão."
                icon={<FileText className="w-5 h-5" />}
              >
                {lgpdRequests.length > 0 ? (
                  <div className="space-y-3">
                    {lgpdRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl bg-[#1A2F5A]/15 border border-[#2D6A4F]/20 px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#F8F9FA]">
                              {req.tipo_solicitacao}
                            </p>
                            <p className="text-[11px] text-[#F8F9FA]/50">
                              {req.created_at
                                ? format(new Date(req.created_at), 'dd/MM/yyyy', { locale: ptBR })
                                : '-'}
                            </p>
                          </div>
                          <span className="text-[11px] px-2 py-1 rounded-full bg-[#0B1221]/60 text-[#F8F9FA]/70 border border-[#2D6A4F]/30">
                            {req.status || 'Em análise'}
                          </span>
                        </div>
                        {req.detalhes && (
                          <p className="mt-1 text-[11px] text-[#F8F9FA]/65">
                            {typeof req.detalhes === 'object' && req.detalhes !== null
                              ? req.detalhes.descricao || JSON.stringify(req.detalhes)
                              : String(req.detalhes)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#F8F9FA]/50">
                    Nenhuma solicitação LGPD registrada para este usuário.
                  </p>
                )}
              </GovCard>

              <GovCard
                title="Política de Retenção"
                subtitle="Como seus dados são mantidos neste ambiente."
              >
                {retentionConfig.length > 0 ? (
                  <ul className="space-y-2 text-xs text-[#F8F9FA]/75">
                    {retentionConfig.map((row) => (
                      <li key={row.id} className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{row.tipo_dado}</p>
                          {row.descricao && (
                            <p className="text-[11px] text-[#F8F9FA]/50">{row.descricao}</p>
                          )}
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#1B4332]/30 text-[#F8F9FA] border border-[#2D6A4F]/40 whitespace-nowrap">
                          {row.dias_retencao} dias
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#F8F9FA]/50">
                    Nenhuma política de retenção cadastrada ainda.
                  </p>
                )}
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