"use client";

import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { Headphones } from 'lucide-react';
import { GovButton } from '@/components/ui/GovButton';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Suporte = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [chamados, setChamados] = useState<any[]>([]);
  const [assunto, setAssunto] = useState('');
  const [descricao, setDescricao] = useState('');
  const [prioridade, setPrioridade] = useState<string>('media');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile?.id) {
      void fetchChamados(profile.id);
    } else if (!authLoading && !profile?.id) {
      setLoading(false);
    }
  }, [profile?.id, authLoading]);

  if (!authLoading && !user) {
    return <Navigate to="/" replace />;
  }

  const fetchChamados = async (userId: string) => {
    setLoading(true);
    try {
      const { data, error } = await (supabase as any)
        .schema('gov_ai')
        .from('chamados')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar chamados:', error);
        toast.error('Não foi possível carregar seus chamados.');
        setChamados([]);
      } else {
        setChamados(data || []);
      }
    } catch (err) {
      console.error('Erro inesperado ao buscar chamados:', err);
      setChamados([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;

    const assuntoTrim = assunto.trim();
    const descricaoTrim = descricao.trim();

    if (!assuntoTrim) {
      toast.error('Informe o assunto do chamado.');
      return;
    }
    if (!descricaoTrim) {
      toast.error('Descreva sua dúvida ou problema.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await (supabase as any)
        .schema('gov_ai')
        .from('chamados')
        .insert({
          user_id: profile.id,
          assunto: assuntoTrim,
          descricao: descricaoTrim,
          prioridade: prioridade,
          status: 'Aberto',
        })
        .select('*')
        .single();

      if (error) {
        console.error('Erro ao criar chamado:', error);
        toast.error('Não foi possível registrar o chamado. Tente novamente.');
        return;
      }

      // Dispara webhook n8n para e-mail e WhatsApp (se configurado)
      const chamadosUrl = import.meta.env.VITE_N8N_CHAMADOS_WEBHOOK_URL;
      const webhookSecret = import.meta.env.VITE_N8N_WEBHOOK_SECRET;
      if (chamadosUrl) {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (webhookSecret) headers['X-Webhook-Secret'] = webhookSecret;
        fetch(chamadosUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            id: data.id,
            assunto: data.assunto,
            descricao: data.descricao,
            prioridade: data.prioridade,
            status: data.status,
            created_at: data.created_at,
            user_nome: profile?.nome ?? '',
            user_email: profile?.email ?? '',
          }),
        }).catch((err) => console.warn('Erro ao enviar webhook chamados:', err));
      }

      setChamados((prev) => [data, ...prev]);
      setAssunto('');
      setDescricao('');
      setPrioridade('media');
      toast.success('Chamado registrado com sucesso. Nossa equipe responderá em até 24 horas úteis.');
    } catch (err) {
      console.error('Erro inesperado ao criar chamado:', err);
      toast.error('Ocorreu um erro inesperado ao registrar o chamado.');
    } finally {
      setSubmitting(false);
    }
  };

  const prioridadeLabel: Record<string, string> = {
    baixa: 'Baixa',
    media: 'Média',
    alta: 'Alta',
  };

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8 max-w-4xl">
          <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Suporte</h1>
          <p className="text-[#F8F9FA]/70 mt-2 text-sm">
            Abra chamados para dúvidas ou problemas técnicos. Nossa equipe responde em até 24 horas
            úteis. Você também pode enviar e-mail para chamado.gov_ia@flowbee.com.br.
          </p>
        </header>

        {loading ? (
          <div className="text-[#F8F9FA]/40 text-sm">Carregando chamados...</div>
        ) : (
          <div className="space-y-8 max-w-4xl">
            <GovCard
              title="Novo chamado"
              subtitle="Registre sua dúvida ou solicitação técnica."
              icon={<Headphones className="w-5 h-5" />}
            >
              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs text-[#F8F9FA]/75 mb-1">Assunto</label>
                  <input
                    type="text"
                    value={assunto}
                    onChange={(e) => setAssunto(e.target.value)}
                    className="w-full bg-[#0B1221] border border-[#2D6A4F]/40 rounded-lg px-3 py-2 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017] placeholder:text-[#F8F9FA]/40"
                    placeholder="Ex.: Erro ao enviar mensagem no assistente"
                    maxLength={200}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#F8F9FA]/75 mb-1">Descrição</label>
                  <textarea
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    rows={4}
                    className="w-full bg-[#0B1221] border border-[#2D6A4F]/40 rounded-lg px-3 py-2 text-[#F8F9FA] resize-none focus:outline-none focus:border-[#D4A017] placeholder:text-[#F8F9FA]/40"
                    placeholder="Descreva em detalhes sua dúvida ou o problema encontrado."
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#F8F9FA]/75 mb-1">Prioridade</label>
                  <select
                    value={prioridade}
                    onChange={(e) => setPrioridade(e.target.value)}
                    className="bg-[#0B1221] border border-[#2D6A4F]/40 rounded-lg px-3 py-2 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  >
                    <option value="baixa">Baixa</option>
                    <option value="media">Média</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>
                <GovButton type="submit" isLoading={submitting}>
                  Enviar chamado
                </GovButton>
              </form>
            </GovCard>

            <GovCard
              title="Meus chamados"
              subtitle="Histórico dos seus registros."
              icon={<Headphones className="w-5 h-5" />}
            >
              {chamados.length === 0 ? (
                <p className="text-sm text-[#F8F9FA]/55">
                  Nenhum chamado registrado ainda.
                </p>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {chamados.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-[#1A2F5A]/20 border border-[#2D6A4F]/30 px-3 py-2 text-xs text-[#F8F9FA]/85"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#F8F9FA]">{c.assunto}</p>
                          <p className="text-[11px] text-[#F8F9FA]/55 mt-1 line-clamp-2">
                            {c.descricao}
                          </p>
                          <p className="text-[11px] text-[#F8F9FA]/45 mt-1">
                            {c.created_at
                              ? format(new Date(c.created_at), "dd/MM/yyyy 'às' HH:mm", {
                                  locale: ptBR,
                                })
                              : '-'}{' '}
                            • Prioridade: {prioridadeLabel[c.prioridade] || c.prioridade}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            c.status === 'Resolvido'
                              ? 'bg-[#1B4332]/50 text-[#2D6A4F]'
                              : c.status === 'Em atendimento'
                                ? 'bg-[#D4A017]/20 text-[#D4A017]'
                                : 'bg-[#0B1221]/60 text-[#F8F9FA]/70'
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GovCard>
          </div>
        )}
      </main>
    </div>
  );
};

export default Suporte;
