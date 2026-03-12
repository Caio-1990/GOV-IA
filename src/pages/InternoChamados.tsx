"use client";

import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { Headphones, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { GovButton } from '@/components/ui/GovButton';
import { toast } from 'sonner';
import { format, formatDistanceToNow, formatDuration, intervalToDuration } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { isSuporteUser } from '@/lib/interno';

const prioridadeLabel: Record<string, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
};

const InternoChamados = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [chamados, setChamados] = useState<any[]>([]);
  const [perfisMap, setPerfisMap] = useState<Record<string, { nome: string; email: string }>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.id && isSuporteUser(profile?.email) && profile?.perfil === 'admin') {
      void fetchChamados();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [profile?.id, profile?.email, profile?.perfil, authLoading]);

  if (!authLoading && !user) {
    return <Navigate to="/" replace />;
  }
  // Aguarda profile antes de decidir — evita piscagem
  if (!authLoading && user && !profile) {
    return (
      <div className="flex min-h-screen bg-[#050B17] items-center justify-center">
        <p className="text-[#F8F9FA]/50 text-sm">Carregando...</p>
      </div>
    );
  }
  if (!authLoading && !isSuporteUser(profile?.email)) {
    return <Navigate to="/dashboard" replace />;
  }
  if (!authLoading && profile?.perfil !== 'admin') {
    return (
      <div className="flex min-h-screen bg-[#050B17]">
        <Sidebar />
        <main className="flex-1 p-8 flex items-center justify-center">
          <p className="text-[#F8F9FA]/60 text-sm">
            Acesso restrito ao e-mail chamado.gov_ia@flowbee.com.br (perfil admin).
          </p>
        </main>
      </div>
    );
  }

  const fetchChamados = async () => {
    setLoading(true);
    try {
      const { data: chamadosData, error } = await (supabase as any)
        .schema('gov_ai')
        .from('chamados')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar chamados:', error);
        toast.error('Não foi possível carregar os chamados.');
        setChamados([]);
        return;
      }

      setChamados(chamadosData || []);

      const userIds = [...new Set((chamadosData || []).map((c: any) => c.user_id))];
      if (userIds.length > 0) {
        const { data: perfisData } = await (supabase as any)
          .schema('gov_ai')
          .from('perfis')
          .select('id, nome, email')
          .in('id', userIds);
        const map: Record<string, { nome: string; email: string }> = {};
        (perfisData || []).forEach((p: any) => {
          map[p.id] = { nome: p.nome || '-', email: p.email || '-' };
        });
        setPerfisMap(map);
      } else {
        setPerfisMap({});
      }
    } catch (err) {
      console.error('Erro ao buscar chamados:', err);
      setChamados([]);
      setPerfisMap({});
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      const updateData: { status: string; resolvido_em?: string } = { status };
      if (status === 'Resolvido') {
        updateData.resolvido_em = new Date().toISOString();
      }
      const { error } = await (supabase as any)
        .schema('gov_ai')
        .from('chamados')
        .update(updateData)
        .eq('id', id);

      if (error) {
        toast.error('Não foi possível atualizar o status.');
        return;
      }
      setChamados((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status, resolvido_em: updateData.resolvido_em } : c))
      );
      toast.success('Status atualizado.');
    } catch (err) {
      toast.error('Erro ao atualizar status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const abertos = chamados.filter((c) => c.status === 'Aberto');
  const emAtendimento = chamados.filter((c) => c.status === 'Em atendimento');
  const resolvidos = chamados.filter((c) => c.status === 'Resolvido');
  const abertosHaMais24h = abertos.filter(
    (c) => new Date().getTime() - new Date(c.created_at).getTime() > 24 * 60 * 60 * 1000
  );

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Chamados — Visão Interna</h1>
            <p className="text-[#F8F9FA]/60">Indicadores e gestão de chamados.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-amber-500/80 bg-amber-500/10 px-3 py-2 rounded-xl border border-amber-500/30">
            <AlertCircle className="w-4 h-4" />
            <span>Área interna</span>
          </div>
        </header>

        {loading ? (
          <p className="text-[#F8F9FA]/40 text-sm">Carregando chamados...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <GovCard title="Abertos" icon={<Clock className="w-5 h-5" />}>
                <span className="text-3xl font-bold text-[#F8F9FA]">{abertos.length}</span>
                <p className="text-xs text-[#F8F9FA]/50 mt-1">Aguardando atendimento</p>
              </GovCard>
              <GovCard title="Em atendimento" icon={<Headphones className="w-5 h-5" />}>
                <span className="text-3xl font-bold text-[#D4A017]">{emAtendimento.length}</span>
                <p className="text-xs text-[#F8F9FA]/50 mt-1">Sendo tratados</p>
              </GovCard>
              <GovCard title="Resolvidos" icon={<CheckCircle className="w-5 h-5" />}>
                <span className="text-3xl font-bold text-[#2D6A4F]">{resolvidos.length}</span>
                <p className="text-xs text-[#F8F9FA]/50 mt-1">Finalizados</p>
              </GovCard>
              <GovCard title="Abertos há 24h+" icon={<AlertCircle className="w-5 h-5" />}>
                <span className={`text-3xl font-bold ${abertosHaMais24h.length > 0 ? 'text-amber-400' : 'text-[#F8F9FA]/60'}`}>
                  {abertosHaMais24h.length}
                </span>
                <p className="text-xs text-[#F8F9FA]/50 mt-1">Fora do SLA</p>
              </GovCard>
            </div>

            <GovCard
              title="Lista de chamados"
              subtitle="Altere o status conforme o atendimento."
              icon={<Headphones className="w-5 h-5" />}
            >
              {chamados.length === 0 ? (
                <p className="text-sm text-[#F8F9FA]/55">Nenhum chamado registrado.</p>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                  {chamados.map((c) => {
                    const p = perfisMap[c.user_id] || { nome: '-', email: '-' };
                    return (
                      <div
                        key={c.id}
                        className="rounded-xl bg-[#0B1221]/60 border border-[#2D6A4F]/40 px-3 py-2 text-xs text-[#F8F9FA]/85"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 flex-1 min-w-0">
                            <p className="font-semibold text-[#F8F9FA]">{c.assunto}</p>
                            <p className="text-[11px] text-[#F8F9FA]/55 line-clamp-2">{c.descricao}</p>
                            <p className="text-[11px] text-[#F8F9FA]/45">
                              {p.nome} ({p.email}) • Prioridade: {prioridadeLabel[c.prioridade] || c.prioridade}
                            </p>
                            <p className="text-[11px] text-[#F8F9FA]/40">
                              {format(new Date(c.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })} —{' '}
                              {formatDistanceToNow(new Date(c.created_at), { addSuffix: true, locale: ptBR })}
                            </p>
                            {c.status === 'Resolvido' && c.resolvido_em && (
                              <p className="text-[11px] text-[#2D6A4F] font-medium mt-0.5">
                                Tempo até resolução:{' '}
                                {formatDuration(
                                  intervalToDuration({
                                    start: new Date(c.created_at),
                                    end: new Date(c.resolvido_em),
                                  }),
                                  { locale: ptBR }
                                )}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <select
                              value={c.status || 'Aberto'}
                              onChange={(e) => handleUpdateStatus(c.id, e.target.value)}
                              disabled={updatingId === c.id}
                              className="bg-[#050B17] border border-[#2D6A4F]/50 rounded-lg px-2 py-1 text-[11px] text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                            >
                              <option value="Aberto">Aberto</option>
                              <option value="Em atendimento">Em atendimento</option>
                              <option value="Resolvido">Resolvido</option>
                            </select>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] ${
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
                      </div>
                    );
                  })}
                </div>
              )}
            </GovCard>
          </>
        )}
      </main>
    </div>
  );
};

export default InternoChamados;
