import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { ShieldCheck } from 'lucide-react';
import { supabase, supabaseAdminClient, type Assistant } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { GovButton } from '@/components/ui/GovButton';
import { toast } from 'sonner';
import { isSuporteUser, isOcultoNaListaAdmin } from '@/lib/interno';

const Admin = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<any[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingReason, setEditingReason] = useState<string>('');
  const [creatingUser, setCreatingUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'usuario'>('usuario');
  const [newUserActive, setNewUserActive] = useState(true);
  const [newUserDashboard, setNewUserDashboard] = useState(false);
  const [newUserAssistantesAll, setNewUserAssistantesAll] = useState(false);
  const [newUserAssistanteIds, setNewUserAssistanteIds] = useState<string[]>([]);
  const [assistentesList, setAssistentesList] = useState<Assistant[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.id && profile.perfil === 'admin') {
      void fetchRequests();
      void fetchAssistentes();
      void fetchUsers();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [profile?.id, profile?.perfil, authLoading]);

  const fetchAssistentes = async () => {
    const { data, error } = await (supabase as any)
      .schema('gov_ai')
      .from('assistentes')
      .select('id, nome, descricao, icone, ativo')
      .eq('ativo', true)
      .order('nome');
    if (!error && data) setAssistentesList(data);
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const { data, error } = await (supabase as any)
        .schema('gov_ai')
        .from('perfis')
        .select('id, nome, email, perfil, ativo, acesso_dashboard, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao carregar usuários (admin):', error);
        toast.error('Não foi possível carregar a lista de usuários.');
        setUsers([]);
      } else {
        const list = data || [];
        const filtered = list.filter((u: { email?: string }) => !isOcultoNaListaAdmin(u?.email));
        setUsers(filtered);
      }
    } catch (err) {
      console.error('Erro inesperado ao carregar usuários (admin):', err);
      toast.error('Erro inesperado ao carregar a lista de usuários.');
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  if (!authLoading && user && isSuporteUser(profile?.email)) {
    return <Navigate to="/interno/chamados" replace />;
  }
  if (!authLoading && !user) {
    return <Navigate to="/dashboard" replace />;
  }
  if (!authLoading && profile !== null && profile?.perfil !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  if (user && profile === null) {
    return (
      <div className="flex min-h-screen bg-[#050B17]">
        <Sidebar />
        <main className="flex-1 p-8 flex items-center justify-center">
          <div className="text-[#F8F9FA]/50 text-sm">Verificando permissão de administrador...</div>
        </main>
      </div>
    );
  }

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data, error } = await (supabase as any)
        .schema('gov_ai')
        .from('solicitacoes_lgpd')
        .select('*, perfis!solicitacoes_lgpd_user_id_fkey(nome, email)')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Erro ao carregar solicitacoes_lgpd (admin):', error);
        toast.error('Não foi possível carregar as solicitações LGPD.');
        setRequests([]);
      } else {
        setRequests(data || []);
      }
    } catch (err) {
      console.error('Erro inesperado ao carregar solicitacoes_lgpd (admin):', err);
      toast.error('Erro inesperado ao carregar as solicitações LGPD.');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      const { error } = await (supabase as any)
        .schema('gov_ai')
        .from('solicitacoes_lgpd')
        .update({ status })
        .eq('id', id);

      if (error) {
        console.error('Erro ao atualizar status solicitacao_lgpd:', error);
        toast.error('Não foi possível atualizar o status da solicitação.');
        return;
      }

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r)),
      );
      toast.success('Status da solicitação atualizado.');
    } catch (err) {
      console.error('Erro inesperado ao atualizar status solicitacao_lgpd:', err);
      toast.error('Erro inesperado ao atualizar o status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStartEditReason = (id: string, currentReason?: string | null) => {
    setEditingId(id);
    setEditingReason(currentReason ?? '');
  };

  const handleCancelEditReason = () => {
    setEditingId(null);
    setEditingReason('');
  };

  const handleSaveReason = async (id: string) => {
    setUpdatingId(id);
    try {
      const { error } = await (supabase as any)
        .schema('gov_ai')
        .from('solicitacoes_lgpd')
        .update({ motivo_negacao: editingReason || null })
        .eq('id', id);

      if (error) {
        console.error('Erro ao atualizar motivo_negacao:', error);
        toast.error('Não foi possível salvar o motivo da negação.');
        return;
      }

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, motivo_negacao: editingReason || null } : r)),
      );
      toast.success('Motivo da negação atualizado.');
      setEditingId(null);
      setEditingReason('');
    } catch (err) {
      console.error('Erro inesperado ao salvar motivo_negacao:', err);
      toast.error('Erro inesperado ao salvar o motivo.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateUser = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      toast.error('Informe nome e e-mail para cadastrar o usuário.');
      return;
    }
    if (
      newUserRole === 'usuario' &&
      !newUserAssistantesAll &&
      (assistentesList.length === 0 || newUserAssistanteIds.length === 0)
    ) {
      toast.error('Selecione "Todos os assistentes" ou marque ao menos um assistente para o usuário.');
      return;
    }

    setCreatingUser(true);

    try {
      // Senha forte: maiúscula, minúscula, número, especial (exigido pelo Supabase)
      const part = crypto.randomUUID().replace(/-/g, '') + Math.random().toString(36).slice(2, 8);
      const randomPassword = part + 'A1!';
      const redirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}/alterar-senha`
          : undefined;

      const { data, error } = await supabaseAdminClient.auth.signUp({
        email: newUserEmail.trim(),
        password: randomPassword,
        options: {
          emailRedirectTo: redirectTo,
        },
      });

      if (error || !data?.user) {
        console.error('Erro ao criar usuário no Auth:', error);
        const msg = (error?.message ?? '').toLowerCase();
        if (msg.includes('rate limit') || msg.includes('email rate limit')) {
          toast.error(
            'Limite de envio de e-mails do Supabase atingido. Aguarde alguns minutos (ou até 1 hora) e tente novamente, ou use outro e-mail para teste.',
            { duration: 8000 }
          );
        } else {
          toast.error(error?.message ?? 'Não foi possível criar o usuário de autenticação.');
        }
        setCreatingUser(false);
        return;
      }

      const authUser = data.user;

      const acessoDashboard = newUserRole === 'admin' ? true : newUserDashboard;
      // perfis deve ter coluna acesso_dashboard (boolean). Se não existir: ALTER TABLE gov_ai.perfis ADD COLUMN acesso_dashboard boolean DEFAULT false;
      const { error: perfilError } = await (supabase as any)
        .schema('gov_ai')
        .from('perfis')
        .insert({
          id: authUser.id,
          nome: newUserName.trim(),
          email: newUserEmail.trim(),
          perfil: newUserRole,
          ativo: newUserActive,
          senha_temporaria: true,
          acesso_dashboard: acessoDashboard,
        });

      if (perfilError) {
        console.error('Erro ao criar perfil em perfis:', perfilError);
        toast.error('Usuário criado no Auth, mas houve erro ao registrar o perfil.');
        setCreatingUser(false);
        return;
      }

      if (newUserRole !== 'admin' && assistentesList.length > 0) {
        const idsToInsert = newUserAssistantesAll
          ? assistentesList.map((a) => a.id)
          : newUserAssistanteIds;
        if (idsToInsert.length > 0) {
          const { error: permError } = await (supabase as any)
            .schema('gov_ai')
            .from('permissoes_assistentes')
            .insert(
              idsToInsert.map((assistente_id: string) => ({
                user_id: authUser.id,
                assistente_id,
              }))
            );
          if (permError) {
            console.error('Erro ao inserir permissoes_assistentes:', permError);
            toast.error('Perfil criado, mas não foi possível salvar as permissões de assistentes.');
          }
        }
      }

      toast.success('Usuário cadastrado e convite enviado por e-mail.');
      setNewUserName('');
      setNewUserEmail('');
      setNewUserRole('usuario');
      setNewUserActive(true);
      setNewUserDashboard(false);
      setNewUserAssistantesAll(false);
      setNewUserAssistanteIds([]);
    } catch (err) {
      console.error('Erro inesperado ao criar usuário:', err);
      toast.error('Ocorreu um erro inesperado ao cadastrar o usuário.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleToggleUserActive = async (id: string, current: boolean) => {
    if (profile?.id === id && current === true) {
      toast.error('Você não pode inativar o próprio usuário administrador.');
      return;
    }
    setUpdatingUserId(id);
    try {
      const { error } = await (supabase as any)
        .schema('gov_ai')
        .from('perfis')
        .update({ ativo: !current })
        .eq('id', id);

      if (error) {
        console.error('Erro ao atualizar ativo em perfis:', error);
        toast.error('Não foi possível atualizar o status do usuário.');
        return;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ativo: !current } : u)),
      );
      toast.success('Status do usuário atualizado.');
    } catch (err) {
      console.error('Erro inesperado ao atualizar usuário:', err);
      toast.error('Erro inesperado ao atualizar o usuário.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleToggleUserDashboard = async (id: string, current: boolean) => {
    setUpdatingUserId(id);
    try {
      const { error } = await (supabase as any)
        .schema('gov_ai')
        .from('perfis')
        .update({ acesso_dashboard: !current })
        .eq('id', id);

      if (error) {
        console.error('Erro ao atualizar acesso_dashboard em perfis:', error);
        toast.error('Não foi possível atualizar o acesso ao Dashboard.');
        return;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, acesso_dashboard: !current } : u)),
      );
      toast.success('Acesso ao Dashboard atualizado.');
    } catch (err) {
      console.error('Erro inesperado ao atualizar acesso_dashboard:', err);
      toast.error('Erro inesperado ao atualizar o acesso ao Dashboard.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Administração</h1>
            <p className="text-[#F8F9FA]/60">
              Governança institucional, segurança e tratamento de dados.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#F8F9FA]/50 bg-[#0B1221]/60 px-3 py-2 rounded-xl border border-[#2D6A4F]/40">
            <span className="w-2 h-2 rounded-full bg-[#2D6A4F]" />
            <span>Perfil administrativo</span>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8">
          <GovCard
            title="Cadastro de Usuários"
            subtitle="Convide novos usuários por e-mail para acessar o Gov IA."
            icon={<ShieldCheck className="w-5 h-5" />}
          >
            <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#F8F9FA]/70">Nome completo</label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="bg-[#0B1221] border border-[#2D6A4F]/40 rounded-lg px-3 py-2 text-xs text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="Nome do servidor ou colaborador"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#F8F9FA]/70">E-mail institucional</label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="bg-[#0B1221] border border-[#2D6A4F]/40 rounded-lg px-3 py-2 text-xs text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="usuario@org.gov.br"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#F8F9FA]/70">Perfil</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as 'admin' | 'usuario')}
                  className="bg-[#0B1221] border border-[#2D6A4F]/40 rounded-lg px-3 py-2 text-xs text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                >
                  <option value="usuario">Usuário</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-[#F8F9FA]/70">Status</label>
                <button
                  type="button"
                  onClick={() => setNewUserActive((prev) => !prev)}
                  className="inline-flex items-center justify-between bg-[#0B1221] border border-[#2D6A4F]/40 rounded-lg px-3 py-2 text-xs text-[#F8F9FA]"
                >
                  <span>{newUserActive ? 'Ativo' : 'Inativo'}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      newUserActive ? 'bg-[#2D6A4F]' : 'bg-[#D4A017]'
                    }`}
                  />
                </button>
              </div>
              {newUserRole === 'usuario' && (
                <>
                  <div className="md:col-span-2 flex flex-col gap-1">
                    <label className="text-xs text-[#F8F9FA]/70 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newUserDashboard}
                        onChange={(e) => setNewUserDashboard(e.target.checked)}
                        className="rounded border-[#2D6A4F]/50 bg-[#0B1221] text-[#D4A017] focus:ring-[#D4A017]"
                      />
                      Liberar acesso ao Dashboard (visão apenas dos dados deste usuário)
                    </label>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <p className="text-xs text-[#F8F9FA]/70">Assistentes permitidos</p>
                    <label className="flex items-center gap-2 text-xs text-[#F8F9FA]/80 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newUserAssistantesAll}
                        onChange={(e) => {
                          setNewUserAssistantesAll(e.target.checked);
                          if (e.target.checked) setNewUserAssistanteIds([]);
                        }}
                        className="rounded border-[#2D6A4F]/50 bg-[#0B1221] text-[#D4A017] focus:ring-[#D4A017]"
                      />
                      Todos os assistentes
                    </label>
                    {!newUserAssistantesAll && assistentesList.length > 0 && (
                      <div className="flex flex-wrap gap-3 pl-5 max-h-32 overflow-y-auto py-2">
                        {assistentesList.map((a) => (
                          <label
                            key={a.id}
                            className="flex items-center gap-2 text-xs text-[#F8F9FA]/80 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={newUserAssistanteIds.includes(a.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setNewUserAssistanteIds((prev) => [...prev, a.id]);
                                } else {
                                  setNewUserAssistanteIds((prev) => prev.filter((id) => id !== a.id));
                                }
                              }}
                              className="rounded border-[#2D6A4F]/50 bg-[#0B1221] text-[#D4A017] focus:ring-[#D4A017]"
                            />
                            <span className="truncate max-w-[180px]" title={a.nome}>
                              {a.icone} {a.nome}
                            </span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
              <div className="md:col-span-2 flex justify-end mt-2">
                <GovButton type="submit" isLoading={creatingUser}>
                  Enviar convite por e-mail
                </GovButton>
              </div>
            </form>
          </GovCard>

          <GovCard
            title="Solicitações LGPD (todas as unidades)"
            subtitle="Acompanhe e atualize o status das solicitações de titulares."
            icon={<ShieldCheck className="w-5 h-5" />}
          >
            {loading ? (
              <p className="text-sm text-[#F8F9FA]/60">Carregando solicitações LGPD...</p>
            ) : requests.length === 0 ? (
              <p className="text-sm text-[#F8F9FA]/60">
                Nenhuma solicitação LGPD registrada até o momento.
              </p>
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-2">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl bg-[#0B1221]/60 border border-[#2D6A4F]/40 px-3 py-2 text-xs text-[#F8F9FA]/85"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-semibold text-[11px] uppercase tracking-wide">
                          {req.tipo_solicitacao}
                        </p>
                        <p className="text-[11px] text-[#F8F9FA]/65">
                          Titular:{' '}
                          <span className="font-medium">
                            {req.perfis?.nome || 'Usuário desconhecido'}
                          </span>{' '}
                          <span className="text-[#F8F9FA]/45">
                            ({req.perfis?.email || 'sem e-mail'})
                          </span>
                        </p>
                        <p className="text-[11px] text-[#F8F9FA]/55">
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
                        {req.detalhes && (
                          <p className="text-[11px] text-[#F8F9FA]/60 mt-1">
                            Descrição da solicitação:{' '}
                            {typeof req.detalhes === 'object' && req.detalhes !== null
                              ? req.detalhes.descricao || JSON.stringify(req.detalhes)
                              : String(req.detalhes)}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <select
                          value={req.status || 'Em análise'}
                          onChange={(e) => handleUpdateStatus(req.id, e.target.value)}
                          disabled={updatingId === req.id}
                          className="bg-[#050B17] border border-[#2D6A4F]/50 rounded-lg px-2 py-1 text-[11px] text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                        >
                          <option value="Em análise">Em análise</option>
                          <option value="Atendida">Atendida</option>
                          <option value="Negada">Negada</option>
                        </select>
                        {req.status === 'Negada' && (
                          <GovButton
                            variant="outline"
                            size="sm"
                            className="text-[11px] px-3 py-1"
                            onClick={() => handleStartEditReason(req.id, req.motivo_negacao)}
                          >
                            {req.motivo_negacao ? 'Editar motivo' : 'Definir motivo'}
                          </GovButton>
                        )}
                      </div>
                    </div>
                    {req.status === 'Negada' && (
                      <>
                        {editingId === req.id ? (
                          <div className="mt-3 space-y-2">
                            <textarea
                              value={editingReason}
                              onChange={(e) => setEditingReason(e.target.value)}
                              rows={3}
                              className="w-full bg-[#050B17] border border-[#2D6A4F]/50 rounded-lg px-2 py-2 text-[11px] text-[#F8F9FA] resize-none focus:outline-none focus:border-[#D4A017] placeholder:text-[#F8F9FA]/40"
                              placeholder="Descreva, em termos claros, o fundamento para a negativa desta solicitação."
                            />
                            <div className="flex justify-end gap-2">
                              <GovButton
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-[11px] px-3 py-1"
                                onClick={handleCancelEditReason}
                                disabled={updatingId === req.id}
                              >
                                Cancelar
                              </GovButton>
                              <GovButton
                                type="button"
                                variant="primary"
                                size="sm"
                                className="text-[11px] px-3 py-1"
                                onClick={() => handleSaveReason(req.id)}
                                isLoading={updatingId === req.id}
                              >
                                Salvar motivo
                              </GovButton>
                            </div>
                          </div>
                        ) : (
                          req.motivo_negacao && (
                            <p className="mt-2 text-[11px] text-red-300">
                              Motivo da negação: {req.motivo_negacao}
                            </p>
                          )
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </GovCard>

          <GovCard
            title="Usuários do Gov IA"
            subtitle="Visualize e gerencie status e acesso ao Dashboard."
            icon={<ShieldCheck className="w-5 h-5" />}
          >
            {usersLoading ? (
              <p className="text-sm text-[#F8F9FA]/60">Carregando usuários...</p>
            ) : users.length === 0 ? (
              <p className="text-sm text-[#F8F9FA]/60">
                Nenhum usuário cadastrado além do administrador atual.
              </p>
            ) : (
              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-2 text-xs text-[#F8F9FA]/85">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-xl bg-[#0B1221]/60 border border-[#2D6A4F]/40 px-3 py-2 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="font-semibold truncate">{u.nome}</p>
                      <p className="text-[11px] text-[#F8F9FA]/60 truncate">{u.email}</p>
                      <p className="text-[11px] text-[#F8F9FA]/45">
                        Perfil:{' '}
                        <span className="font-medium">{u.perfil}</span>
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleUserActive(u.id, !!u.ativo)}
                        disabled={updatingUserId === u.id}
                        className="inline-flex items-center justify-between bg-[#050B17] border border-[#2D6A4F]/60 rounded-lg px-2 py-1 w-32"
                      >
                        <span className="text-[11px]">
                          {u.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            u.ativo ? 'bg-[#2D6A4F]' : 'bg-[#D4A017]'
                          }`}
                        />
                      </button>
                      {u.perfil !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleToggleUserDashboard(u.id, !!u.acesso_dashboard)}
                          disabled={updatingUserId === u.id}
                          className="inline-flex items-center justify-between bg-[#050B17] border border-[#2D6A4F]/60 rounded-lg px-2 py-1 w-32"
                        >
                          <span className="text-[11px]">
                            Dashboard {u.acesso_dashboard ? 'liberado' : 'bloqueado'}
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full ${
                              u.acesso_dashboard ? 'bg-[#2D6A4F]' : 'bg-[#D4A017]'
                            }`}
                          />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GovCard>
        </div>
      </main>
    </div>
  );
};

export default Admin;

