"use client";

import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { ShieldCheck, FileText, Info } from 'lucide-react';
import { GovButton } from '@/components/ui/GovButton';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Privacy = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [consents, setConsents] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [retentionConfig, setRetentionConfig] = useState<any[]>([]);
  const [newRequestType, setNewRequestType] = useState<string>('acesso');
  const [newRequestDetails, setNewRequestDetails] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile?.id) {
      void fetchPrivacyData(profile.id);
    } else if (!authLoading && !profile?.id) {
      setLoading(false);
    }
  }, [profile?.id, authLoading]);

  if (!authLoading && !user) {
    return <Navigate to="/" replace />;
  }

  const fetchPrivacyData = async (userId: string) => {
    setLoading(true);

    try {
      const { data: consentList, error: consentError } = await (supabase as any)
        .schema('gov_ai')
        .from('consentimentos_lgpd')
        .select('*')
        .eq('user_id', userId)
        .order('data_consentimento', { ascending: false });

      if (!consentError) {
        setConsents(consentList || []);
      } else {
        console.error('Erro ao buscar consentimentos_lgpd (tela privacidade):', consentError);
        setConsents([]);
      }

      const { data: solicitacoes, error: solError } = await (supabase as any)
        .schema('gov_ai')
        .from('solicitacoes_lgpd')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (!solError) {
        setRequests(solicitacoes || []);
      } else {
        console.error('Erro ao buscar solicitacoes_lgpd (tela privacidade):', solError);
        setRequests([]);
      }

      const { data: retencao, error: retError } = await (supabase as any)
        .schema('gov_ai')
        .from('config_retencao')
        .select('*')
        .order('tipo_dado', { ascending: true });

      if (!retError) {
        setRetentionConfig(retencao || []);
      } else {
        console.error('Erro ao buscar config_retencao (tela privacidade):', retError);
        setRetentionConfig([]);
      }
    } catch (err) {
      console.error('Erro inesperado ao carregar dados de privacidade:', err);
      setConsents([]);
      setRequests([]);
      setRetentionConfig([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!profile?.id) return;

    if (!newRequestDetails.trim()) {
      toast.error('Descreva, ainda que brevemente, o motivo da sua solicitação LGPD.');
      return;
    }

    setSubmitting(true);

    try {
      const { data, error } = await (supabase as any)
        .schema('gov_ai')
        .from('solicitacoes_lgpd')
        .insert({
          user_id: profile.id,
          tipo_solicitacao: newRequestType,
          status: 'Em análise',
          detalhes: { descricao: newRequestDetails.trim() },
        })
        .select('*')
        .single();

      if (error) {
        console.error('Erro ao criar solicitacao_lgpd:', error);
        toast.error('Não foi possível registrar sua solicitação. Tente novamente.');
        return;
      }

      setRequests((prev) => [data, ...prev]);
      setNewRequestDetails('');
      setNewRequestType('acesso');
      toast.success('Sua solicitação LGPD foi registrada com sucesso.');
    } catch (err) {
      console.error('Erro inesperado ao criar solicitacao_lgpd:', err);
      toast.error('Ocorreu um erro inesperado ao registrar a solicitação.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8 max-w-4xl">
          <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">
            Privacidade e Dados Pessoais
          </h1>
          <p className="text-[#F8F9FA]/70 mt-2 text-sm">
            Nesta área você pode visualizar como seus dados são tratados no Gov IA, quais
            consentimentos já foram registrados e o histórico de solicitações relacionadas à LGPD.
          </p>
        </header>

        {loading ? (
          <div className="text-[#F8F9FA]/40 text-sm">Carregando informações de privacidade...</div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <GovCard
                title="Histórico de Consentimentos"
                subtitle="Registros de aceite e revogação relacionados à LGPD."
                icon={<ShieldCheck className="w-5 h-5" />}
              >
                {consents.length > 0 ? (
                  <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                    {consents.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl bg-[#1A2F5A]/20 border border-[#2D6A4F]/30 px-3 py-2 text-xs text-[#F8F9FA]/80"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold">{c.tipo_consentimento}</p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] ${
                              c.consentido && !c.revogado
                                ? 'bg-[#1B4332]/50 text-[#F8F9FA]'
                                : 'bg-red-900/30 text-red-300'
                            }`}
                          >
                            {c.consentido && !c.revogado ? 'Ativo' : 'Revogado / não consentido'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#F8F9FA]/55 mt-1">
                          Data:{' '}
                          {c.data_consentimento
                            ? format(new Date(c.data_consentimento), "dd/MM/yyyy 'às' HH:mm", {
                                locale: ptBR,
                              })
                            : '-'}
                        </p>
                        <p className="text-[11px] text-[#F8F9FA]/55">
                          Versão do termo: <span className="font-mono">{c.versao_termo}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#F8F9FA]/55">
                    Nenhum consentimento registrado ainda para este usuário.
                  </p>
                )}
              </GovCard>

              <GovCard
                title="Solicitações LGPD"
                subtitle="Pedidos já registrados de acesso, retificação ou eliminação de dados."
                icon={<FileText className="w-5 h-5" />}
              >
                <div className="space-y-4">
                  <form onSubmit={handleCreateRequest} className="space-y-3 rounded-xl bg-[#0B1221]/50 border border-[#2D6A4F]/30 p-3 text-xs">
                    <p className="text-[11px] text-[#F8F9FA]/60 mb-1">
                      Utilize este formulário para registrar uma solicitação relacionada aos seus dados pessoais
                      (por exemplo: acesso, correção, eliminação ou anonimização).
                    </p>
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] text-[#F8F9FA]/75">Tipo de solicitação</label>
                      <select
                        value={newRequestType}
                        onChange={(e) => setNewRequestType(e.target.value)}
                        className="bg-[#050B17] border border-[#2D6A4F]/40 rounded-lg px-2 py-2 text-[#F8F9FA] text-xs focus:outline-none focus:border-[#D4A017]"
                      >
                        <option value="acesso">Acesso aos dados</option>
                        <option value="retificacao">Retificação / correção</option>
                        <option value="eliminacao">Eliminação de dados</option>
                        <option value="anonimizacao">Anonimização</option>
                        <option value="portabilidade">Portabilidade</option>
                        <option value="outros">Outros</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] text-[#F8F9FA]/75">Descreva sua solicitação</label>
                      <textarea
                        value={newRequestDetails}
                        onChange={(e) => setNewRequestDetails(e.target.value)}
                        rows={3}
                        className="bg-[#050B17] border border-[#2D6A4F]/40 rounded-lg px-2 py-2 text-[#F8F9FA] text-xs resize-none focus:outline-none focus:border-[#D4A017] placeholder:text-[#F8F9FA]/40"
                        placeholder="Ex.: Gostaria de acessar o histórico de interações com determinado assistente, eliminar conversas antigas, etc."
                      />
                    </div>
                    <GovButton
                      type="submit"
                      size="sm"
                      className="mt-1"
                      isLoading={submitting}
                    >
                      Enviar nova solicitação
                    </GovButton>
                  </form>

                  {requests.length > 0 ? (
                    <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                      {requests.map((req) => (
                        <div
                          key={req.id}
                          className="rounded-xl bg-[#1C1C1E]/70 border border-[#2D6A4F]/30 px-3 py-2 text-xs text-[#F8F9FA]/80"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold">{req.tipo_solicitacao}</p>
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#0B1221]/60 text-[#F8F9FA]/80 border border-[#2D6A4F]/40">
                              {req.status || 'Em análise'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#F8F9FA]/55 mt-1">
                            Criada em:{' '}
                            {req.created_at
                              ? format(new Date(req.created_at), "dd/MM/yyyy 'às' HH:mm", {
                                  locale: ptBR,
                                })
                              : '-'}
                          </p>
                          {req.prazo_atendimento && (
                            <p className="text-[11px] text-[#F8F9FA]/55">
                              Prazo estimado:{' '}
                              {format(new Date(req.prazo_atendimento), 'dd/MM/yyyy', {
                                locale: ptBR,
                              })}
                            </p>
                          )}
                          {req.motivo_negacao && (
                            <p className="text-[11px] text-red-300 mt-1">
                              Motivo da negação: {req.motivo_negacao}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#F8F9FA]/55">
                      Nenhuma solicitação LGPD registrada para este usuário.
                    </p>
                  )}
                </div>
              </GovCard>
            </div>

            <GovCard
              title="Política de Retenção de Dados"
              subtitle="Resumo das configurações de quanto tempo cada tipo de dado é mantido."
              icon={<Info className="w-5 h-5" />}
            >
              {retentionConfig.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-[#F8F9FA]/80 border-separate border-spacing-y-2">
                    <thead className="text-[11px] uppercase tracking-wide text-[#F8F9FA]/50">
                      <tr>
                        <th className="px-2 py-1">Tipo de dado</th>
                        <th className="px-2 py-1">Descrição</th>
                        <th className="px-2 py-1 w-28">Retenção</th>
                      </tr>
                    </thead>
                    <tbody>
                      {retentionConfig.map((row) => (
                        <tr key={row.id} className="bg-[#0B1221]/40">
                          <td className="px-2 py-2 font-semibold align-top">{row.tipo_dado}</td>
                          <td className="px-2 py-2 text-[11px] text-[#F8F9FA]/60 align-top">
                            {row.descricao || '-'}
                          </td>
                          <td className="px-2 py-2 align-top">
                            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#1B4332]/40 text-[#F8F9FA] border border-[#2D6A4F]/50 text-[11px]">
                              {row.dias_retencao} dias
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-[#F8F9FA]/55">
                  Nenhuma configuração de retenção cadastrada ainda para este ambiente.
                </p>
              )}
            </GovCard>
          </div>
        )}
      </main>
    </div>
  );
};

export default Privacy;

