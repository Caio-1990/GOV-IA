import React, { useEffect, useRef, useState } from 'react';
import { supabase, type Assistant, type Conversation, type Message } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useIsMobile } from '@/hooks/use-mobile';
import { GovButton } from '@/components/ui/GovButton';
import { DocumentManager, type UploadedDocument } from '@/components/DocumentManager';
import ChatHistoryList from '@/components/ChatHistoryList';
import { Shield, Plus, Send, User, LogOut } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;

const Chat = () => {
  const { profile } = useAuth();
  const isMobile = useIsMobile();
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [selectedAssistant, setSelectedAssistant] = useState<Assistant | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loadingAssistants, setLoadingAssistants] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [assistantDocuments, setAssistantDocuments] = useState<Record<string, UploadedDocument[]>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentDocuments = selectedAssistant
    ? assistantDocuments[selectedAssistant.id] ?? []
    : [];

  useEffect(() => {
    if (profile) {
      void fetchAssistants();
      void fetchConversations();
    }
  }, [profile]);

  useEffect(() => {
    if (!activeConversation) {
      setMessages([]);
      return;
    }

    void fetchMessages(activeConversation);
  }, [activeConversation]);

  useEffect(() => {
    if (!activeConversation) return;

    const channel = supabase
      .channel(`mensagens-${activeConversation}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'gov_ai',
          table: 'mensagens',
          filter: `conversa_id=eq.${activeConversation}`,
        },
        (payload) => {
          const inserted = payload.new as Message;
          setMessages((prev) => {
            if (prev.some((message) => message.id === inserted.id)) {
              return prev;
            }
            return [...prev, inserted];
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleUploadFiles = (files: UploadedDocument[]) => {
    if (!selectedAssistant) {
      toast.error('Selecione um assistente antes de enviar arquivos.');
      return;
    }

    setAssistantDocuments((prev) => {
      const current = prev[selectedAssistant.id] ?? [];
      return {
        ...prev,
        [selectedAssistant.id]: [...current, ...files],
      };
    });

    toast.success('Arquivos enviados para o assistente.');
  };

  const handleRemoveFile = (fileId: string) => {
    if (!selectedAssistant) {
      return;
    }

    setAssistantDocuments((prev) => {
      const current = prev[selectedAssistant.id] ?? [];
      const updated = current.filter((file) => file.id !== fileId);
      return {
        ...prev,
        [selectedAssistant.id]: updated,
      };
    });

    toast.success('Arquivo removido.');
  };

  const handleDownloadDocument = () => {
    if (!selectedAssistant) {
      toast.error('Selecione um assistente antes de baixar documentos.');
      return;
    }

    if (currentDocuments.length === 0) {
      toast.error('Nenhum arquivo disponível para download.');
      return;
    }

    const payload = {
      assistant: selectedAssistant.nome,
      generatedAt: new Date().toISOString(),
      documents: currentDocuments,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = selectedAssistant.nome
      .replace(/[^a-zA-Z0-9-_]/g, '-')
      .toLowerCase() || 'documentos';
    link.href = url;
    link.download = `${safeName}-documentos.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Pacote de documentos pronto para download.');
  };

  const fetchAssistants = async () => {
    setLoadingAssistants(true);

    const { data, error } = await supabase
      .from('assistentes')
      .select('*')
      .eq('ativo', true)
      .order('nome');

    setLoadingAssistants(false);

    if (error) {
      toast.error('Erro ao buscar assistentes.');
      return;
    }

    if (data) {
      const assistantsData = data as Assistant[];
      setAssistants(assistantsData);
      setSelectedAssistant((prev) => prev ?? assistantsData[0] ?? null);
    }
  };

  const fetchConversations = async () => {
    if (!profile) return;

    const { data, error } = await supabase
      .from('conversas')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Erro ao buscar conversas.');
      return;
    }

    if (data) {
      const conversationsData = data as Conversation[];
      setConversations(conversationsData);
      setActiveConversation((prev) => prev ?? conversationsData[0]?.id ?? null);
    } else {
      setConversations([]);
    }
  };

  const fetchMessages = async (conversaId: string) => {
    const { data, error } = await supabase
      .from('mensagens')
      .select('*')
      .eq('conversa_id', conversaId)
      .order('created_at', { ascending: true });

    if (error) {
      toast.error('Erro ao buscar mensagens.');
      return;
    }

    if (data) {
      setMessages(data as Message[]);
    }
  };

  const startNewChat = () => {
    setActiveConversation(null);
    setMessages([]);
    setInput('');
    setIsAssistantTyping(false);
    if (isMobile) {
      setMobileHistoryOpen(false);
    }
  };

  const handleConversationSelect = (conversationId: string) => {
    if (isMobile) {
      setMobileHistoryOpen(false);
    }

    if (conversationId === activeConversation) {
      void fetchMessages(conversationId);
      return;
    }
    setActiveConversation(conversationId);
  };

  const handleAssistantSelect = (assistant: Assistant) => {
    setSelectedAssistant(assistant);
    startNewChat();
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || !selectedAssistant || !profile) return;

    setIsSending(true);
    const userMessage = input.trim();
    setInput('');

    let conversaId = activeConversation;

    if (!conversaId) {
      conversaId = crypto.randomUUID();
      const { error: convError } = await supabase.from('conversas').insert({
        id: conversaId,
        user_id: profile.id,
        assistente_id: selectedAssistant.id,
        titulo: `${selectedAssistant.nome}: ${userMessage.substring(0, 40)}`,
      });

      if (convError) {
        toast.error('Erro ao iniciar conversa.');
        setIsSending(false);
        return;
      }

      setActiveConversation(conversaId);
      void fetchConversations();
    }

    const newUserMessage: Message = {
      id: crypto.randomUUID(),
      conversa_id: conversaId,
      role: 'user',
      conteudo: userMessage,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newUserMessage]);
    const { error: msgError } = await supabase.from('mensagens').insert(newUserMessage);

    if (msgError) {
      toast.error('Erro ao salvar mensagem.');
    }

    if (!N8N_WEBHOOK_URL) {
      toast.error('Webhook n8n não configurado.');
      setIsAssistantTyping(false);
      setIsSending(false);
      return;
    }

    setIsAssistantTyping(true);

    const response = await fetch(
      N8N_WEBHOOK_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversa_id: conversaId,
          assistente_id: selectedAssistant.id,
          user_id: profile.id,
          mensagem: userMessage,
        }),
      },
    ).catch(() => {
      toast.error('Erro ao contatar o assistente.');
      setIsAssistantTyping(false);
      setIsSending(false);
      return null;
    });

    if (!response) {
      return;
    }

    if (!response.ok) {
      toast.error('Erro ao enviar mensagem para o assistente.');
      setIsAssistantTyping(false);
      setIsSending(false);
      return;
    }

    await fetchMessages(conversaId);
    await fetchConversations();
    setIsAssistantTyping(false);
    setIsSending(false);
  };

  const formatDate = (value: string) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(value));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Você saiu do aplicativo.');
  };

  return (
    <div className="flex min-h-screen flex-col xl:flex-row bg-[#050B17] text-[#F8F9FA]">
      <aside className="w-full xl:w-72 shrink-0 bg-gradient-to-b from-[#0F1A2E]/80 to-[#0B1221] border-r border-[#2D6A4F]/40 shadow-2xl">
        <div className="px-6 py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#1C3442] border border-[#D4A017] mb-4">
            <Shield className="w-6 h-6 text-[#D4A017]" />
          </div>
          <h2 className="text-lg font-semibold tracking-tight">Gov IA</h2>
        </div>
        <div className="px-6 pb-6">
          <GovButton
            type="button"
            className="w-full rounded-2xl py-3 font-semibold"
            onClick={startNewChat}
          >
            <Plus className="w-4 h-4" />
            Nova conversa
          </GovButton>
        </div>
        <div className="flex-1 overflow-y-auto px-4 space-y-3 pb-6">
          {loadingAssistants ? (
            <div className="text-xs uppercase tracking-[0.4em] text-[#F8F9FA]/50">
              Carregando assistentes...
            </div>
          ) : assistants.length > 0 ? (
            assistants.map((assistant) => (
              <button
                key={assistant.id}
                onClick={() => handleAssistantSelect(assistant)}
                className={cn(
                  'w-full rounded-2xl border px-3 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A017]',
                  selectedAssistant?.id === assistant.id
                    ? 'border-[#D4A017] bg-[#1B4332]/40 shadow-[0_20px_45px_rgba(13,17,22,0.45)]'
                    : 'border-transparent bg-[#0A1524]/60 hover:border-[#2D6A4F]/60',
                )}
              >
                <p className="text-sm font-semibold">{assistant.nome}</p>
                <p className="text-[11px] text-[#F8F9FA]/60 mt-1">{assistant.descricao}</p>
              </button>
            ))
          ) : (
            <p className="text-xs text-[#F8F9FA]/60">Nenhum assistente ativo.</p>
          )}
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        {isMobile && (
          <div className="border-b border-[#2D6A4F]/20 bg-[#02040A]/90 px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.5em] text-[#F8F9FA]/50">Histórico</p>
              <p className="text-[11px] text-[#F8F9FA]/60">
                Toque para navegar pelas conversas salvas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileHistoryOpen((prev) => !prev)}
              className="text-xs font-semibold uppercase tracking-[0.3em] text-[#D4A017]"
            >
              {mobileHistoryOpen ? 'Ocultar' : 'Ver'}
            </button>
          </div>
        )}

        {isMobile && mobileHistoryOpen && (
          <div className="border-b border-[#2D6A4F]/20 bg-[#02040A]/90 px-4 pb-4">
            <ChatHistoryList
              conversations={conversations}
              activeConversation={activeConversation}
              formatDate={formatDate}
              onSelectConversation={handleConversationSelect}
              emptyLabel="Nenhuma conversa registrada ainda."
            />
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          <section className="flex flex-1 flex-col bg-[#03060E]/80">
            <div className="border-b border-[#2D6A4F]/20 px-6 py-5">
              <div className="flex flex-col gap-1">
                <p className="text-[10px] uppercase tracking-[0.5em] text-[#F8F9FA]/50">
                  Assistente conectado
                </p>
                <h1 className="text-3xl font-bold">
                  {selectedAssistant?.nome ?? 'Selecione um assistente'}
                </h1>
                <p className="text-sm text-[#F8F9FA]/60 max-w-2xl">
                  {selectedAssistant?.descricao ??
                    'Selecione um assistente para iniciar um atendimento inteligente.'}
                </p>
              </div>
              {conversations.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {conversations.map((conversation) => (
                    <button
                      key={conversation.id}
                      onClick={() => handleConversationSelect(conversation.id)}
                      className={cn(
                        'rounded-full border px-4 py-1.5 text-[12px] transition',
                        conversation.id === activeConversation
                          ? 'border-[#D4A017] bg-[#D4A017]/10 text-[#F8F9FA]'
                          : 'border-[#2D6A4F]/40 text-[#F8F9FA]/70 hover:border-[#D4A017]',
                      )}
                    >
                      {conversation.titulo || 'Nova conversa'}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
              {messages.length > 0 ? (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'max-w-[85%] rounded-3xl px-5 py-3 shadow-[0_20px_45px_rgba(0,0,0,0.45)] transition',
                      msg.role === 'user'
                        ? 'self-end bg-[#1E4126] text-[#F8F9FA]'
                        : 'self-start bg-[#0F1625] border border-[#2D6A4F]/30 text-[#F8F9FA]',
                    )}
                  >
                    <div className="text-sm leading-relaxed text-[#F8F9FA]">
                      <ReactMarkdown
                        components={{
                          p: ({ node, ...props }) => <p className="m-0" {...props} />,
                        }}
                      >
                        {msg.conteudo}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-dashed border-[#2D6A4F]/60 px-6 py-12 text-center text-sm text-[#F8F9FA]/60">
                  {selectedAssistant
                    ? 'Conte uma situação ou dúvida para que o assistente possa responder.'
                    : 'Selecione um assistente para começar a conversa.'}
                </div>
              )}

              {isAssistantTyping && (
                <div className="flex max-w-[70%] items-center gap-3 self-start rounded-3xl border border-[#2D6A4F]/40 bg-[#1B4332]/40 px-5 py-3 text-xs uppercase tracking-[0.4em] text-[#D4A017]/80">
                  <div className="flex items-center gap-1">
                    <span
                      className="h-2 w-2 rounded-full bg-[#D4A017] animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="h-2 w-2 rounded-full bg-[#D4A017] animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    />
                    <span
                      className="h-2 w-2 rounded-full bg-[#D4A017] animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                  <span>digitando...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-6 pb-6">
              <DocumentManager
                assistantName={selectedAssistant?.nome ?? null}
                userName={profile?.nome ?? null}
                uploadedFiles={currentDocuments}
                onUploadFiles={handleUploadFiles}
                onRemoveFile={handleRemoveFile}
                onDownloadDocument={handleDownloadDocument}
                disabledDownload={currentDocuments.length === 0}
              />
            </div>

            <form
              onSubmit={handleSendMessage}
              className="flex flex-wrap items-center gap-3 border-t border-[#2D6A4F]/30 bg-[#02040A]/90 px-6 py-4"
            >
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={
                  selectedAssistant
                    ? 'Digite sua mensagem...'
                    : 'Selecione um assistente para habilitar o envio'
                }
                disabled={!selectedAssistant || isSending}
                className="flex-1 min-w-[220px] rounded-2xl border border-[#2D6A4F]/50 bg-[#0B111C]/70 px-4 py-3 text-sm text-[#F8F9FA] placeholder:text-[#F8F9FA]/40 focus:border-[#D4A017] focus:outline-none"
              />
              <GovButton
                type="submit"
                className="flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
                isLoading={isSending}
                disabled={!selectedAssistant}
              >
                <Send className="w-4 h-4" />
                Enviar
              </GovButton>
            </form>

            {isMobile && (
              <div className="border-t border-[#2D6A4F]/30 bg-[#02040A]/90 px-4 py-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2D6A4F]/50 bg-[#0F1625]/60">
                    <User className="h-6 w-6 text-[#D4A017]" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.5em] text-[#F8F9FA]/50">
                      {profile?.nome ?? 'Usuário'}
                    </p>
                    <p className="text-xs text-[#F8F9FA]/60">Conectado</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-2xl border border-[#2D6A4F]/40 bg-[#1B4332]/30 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A017] transition hover:border-[#D4A017] hover:bg-[#1B4332]/60"
                >
                  <LogOut className="h-4 w-4" />
                  Sair
                </button>
              </div>
            )}
          </section>

          <section className="hidden xl:flex w-72 flex-col border-l border-[#2D6A4F]/30 bg-[#080D18]/80">
            <div className="px-6 pt-6 pb-4 border-b border-[#2D6A4F]/30 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2D6A4F]/50 bg-[#0F1625]/60">
                  <User className="h-6 w-6 text-[#D4A017]" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.5em] text-[#F8F9FA]/50">
                    Usuário conectado
                  </p>
                  <p className="text-sm font-semibold text-[#F8F9FA]">
                    {profile?.nome ?? 'Usuário'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#2D6A4F]/40 bg-[#1B4332]/30 px-4 py-3 text-sm font-semibold text-[#F8F9FA] transition hover:border-[#D4A017] hover:bg-[#1B4332]/70"
              >
                <LogOut className="h-4 w-4 text-[#D4A017]" />
                Sair
              </button>
            </div>
            <div className="px-6 py-5">
              <p className="text-xs uppercase tracking-[0.4em] text-[#F8F9FA]/60 mb-1">
                Histórico
              </p>
              <h2 className="text-lg font-semibold text-[#F8F9FA]">
                Conversas salvas
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-3">
              {conversations.length > 0 ? (
                <>
                  {conversations.map((conversation) => {
                    const isActive = conversation.id === activeConversation;
                    return (
                      <button
                        key={conversation.id}
                        onClick={() => handleConversationSelect(conversation.id)}
                        className={cn(
                          'w-full rounded-2xl border px-4 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A017]',
                          isActive
                            ? 'border-[#D4A017] bg-[#1B4332]/40 shadow-lg'
                            : 'border-transparent bg-[#0B1221]/60 hover:border-[#2D6A4F]/60',
                        )}
                      >
                        <p className="text-sm font-semibold text-[#F8F9FA]">
                          {conversation.titulo || 'Nova conversa'}
                        </p>
                        <p className="text-[11px] text-[#F8F9FA]/60 mt-1">
                          {formatDate(conversation.created_at)}
                        </p>
                      </button>
                    );
                  })}
                </>
              ) : (
                <p className="text-xs text-[#F8F9FA]/60">Nenhuma conversa registrada ainda.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Chat;