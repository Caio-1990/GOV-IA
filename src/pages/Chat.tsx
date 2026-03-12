"use client";
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { supabase, type Assistant, type Conversation, type Message } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import Sidebar from '@/components/Sidebar';
import { GovButton } from '@/components/ui/GovButton';
import DocumentManager, { type UploadedDocument } from '@/components/DocumentManager';
import { Send, Plus, MessageSquare, ChevronLeft, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import { cn, isValidUuid } from '@/lib/utils';

const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;
const N8N_DOCUMENT_URL = import.meta.env.VITE_N8N_DOCUMENT_URL;
const N8N_WEBHOOK_SECRET = import.meta.env.VITE_N8N_WEBHOOK_SECRET;

const MODEL_OPTIONS = [
  { value: 'gpt', label: 'GPT-4o' },
  { value: 'claude', label: 'Claude' },
  { value: 'gemini', label: 'Gemini' },
];

const Chat = () => {
  const { assistantId } = useParams();
  const location = useLocation();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [assistant, setAssistant] = useState<Assistant | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialModel = (location.state as any)?.model ?? 'gpt';
  const [selectedModel, setSelectedModel] = useState<string>(initialModel);

  useEffect(() => {
    const listener = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        toast.error('Sessão expirada. Por favor, faça login novamente.');
        navigate('/login');
      }
    });
    const subscription = (listener && (listener as any).data && (listener as any).data.subscription) || null;
    return () => {
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    };
  }, [navigate]);

  useEffect(() => {
    if (assistantId) fetchAssistant();
  }, [assistantId]);

  useEffect(() => {
    setSelectedModel(initialModel);
  }, [assistantId]);

  const fetchAssistant = async () => {
    const { data, error } = await supabase
      .schema('gov_ai')
      .from('assistentes')
      .select('*')
      .eq('id', assistantId)
      .single();
    if (!error) setAssistant(data);
  };

  const fetchConversations = useCallback(async () => {
    if (!assistantId || !profile?.id) return;
    const { data, error } = await supabase
      .schema('gov_ai')
      .from('conversas')
      .select('*')
      .eq('assistente_id', assistantId)
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    if (!error) {
      const list = data || [];
      setConversations(list);
      setActiveConversation((prev) => prev ?? list[0]?.id ?? null);
    }
  }, [assistantId, profile?.id]);

  const fetchMessages = useCallback(async (conversationId: string) => {
    const { data, error } = await supabase
      .schema('gov_ai')
      .from('mensagens')
      .select('*')
      .eq('conversa_id', conversationId)
      .order('created_at', { ascending: true });
    if (!error) {
      setMessages(data ?? []);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation);
    } else {
      setMessages([]);
    }
  }, [activeConversation, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Realtime: escuta novas mensagens da conversa ativa
  useEffect(() => {
    if (!activeConversation) return;
    const channel = supabase
      .channel(`msgs-${activeConversation}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'gov_ai',
        table: 'mensagens',
        filter: `conversa_id=eq.${activeConversation}`,
      }, (payload) => {
        const nova = payload.new as Message;
        setMessages((prev) => {
          if (prev.some((m) => m.id === nova.id)) return prev;
          return [...prev, nova];
        });
        // Se chegou mensagem do assistente, para o typing
        if (nova.role === 'assistant') {
          setIsTyping(false);
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [activeConversation]);

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!assistant || isSending || (!input.trim() && documents.length === 0)) return;

    setIsSending(true);
    const userMessage = input.trim();
    setInput('');

    // Cria conversa se não existir
    let conversationId = activeConversation;
    if (!conversationId) {
      const { data, error } = await supabase
        .schema('gov_ai')
        .from('conversas')
        .insert({
          user_id: profile?.id,
          assistente_id: assistant.id,
          titulo: userMessage.substring(0, 64) || `Conversa ${new Date().toLocaleTimeString()}`,
        })
        .select()
        .single();
      if (error || !data) {
        toast.error('Erro ao iniciar conversa.');
        setIsSending(false);
        return;
      }
      conversationId = data.id;
      setActiveConversation(conversationId);
      fetchConversations();
    }

    // Mensagem otimista na tela
    const msgOtimista: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      conteudo: documents.length > 0
        ? `${userMessage ? userMessage + '\n\n' : ''}📎 ${documents.length} arquivo(s): ${documents.map(d => d.nome).join(', ')}`
        : userMessage,
      created_at: new Date().toISOString(),
      conversa_id: conversationId!,
    };
    setMessages((prev) => [...prev, msgOtimista]);
    setIsTyping(true);

    // Só chama o n8n se todos os IDs forem UUIDs válidos (evita Erro 500 por string vazia no banco)
    const conversationIdValid = isValidUuid(conversationId);
    const assistantIdValid = isValidUuid(assistant?.id);
    const userIdValid = isValidUuid(profile?.id);
    if (!conversationIdValid || !assistantIdValid || !userIdValid) {
      console.error('[Chat] Webhook não chamado: IDs inválidos ou vazios.', {
        conversationId: conversationIdValid,
        assistente_id: assistantIdValid,
        user_id: userIdValid,
      });
      toast.error('Dados da conversa inválidos. Tente iniciar uma nova conversa.');
      setIsTyping(false);
      setIsSending(false);
      return;
    }

    try {
      // SE tem documentos → usa webhook de documentos
      if (documents.length > 0) {
        if (!N8N_DOCUMENT_URL) {
          toast.error('Webhook de documentos não configurado.');
          setIsTyping(false);
          setIsSending(false);
          return;
        }

        const arquivos = documents.map((doc) => ({
          nome: doc.nome,
          tipo: doc.tipo,
          tamanho: doc.tamanho,
          base64: doc.base64,
        }));

        const docHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
        if (N8N_WEBHOOK_SECRET) docHeaders['X-Webhook-Secret'] = N8N_WEBHOOK_SECRET;
        const response = await fetch(N8N_DOCUMENT_URL, {
          method: 'POST',
          headers: docHeaders,
          body: JSON.stringify({
            conversa_id: conversationId,
            assistente_id: assistant.id,
            user_id: profile!.id,
            modelo: selectedModel,
            instrucao: userMessage || 'Analise este documento',
            arquivos,
          }),
        });

        if (!response.ok) {
          console.error('[Chat] Webhook documentos falhou:', response.status, await response.text().catch(() => ''));
          toast.error('Erro ao processar documento. Tente novamente.');
          setIsTyping(false);
          setIsSending(false);
          return;
        }

        // Após o processamento de documentos, força um refresh das mensagens
        await fetchMessages(conversationId!);
        setDocuments([]);
      } else {
        // SE não tem documentos → usa webhook de chat normal
        if (!N8N_WEBHOOK_URL) {
          toast.error('Webhook não configurado.');
          setIsTyping(false);
          setIsSending(false);
          return;
        }

        try {
          const chatHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
          if (N8N_WEBHOOK_SECRET) chatHeaders['X-Webhook-Secret'] = N8N_WEBHOOK_SECRET;
          const response = await fetch(N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: chatHeaders,
            body: JSON.stringify({
              conversa_id: conversationId,
              assistente_id: assistant.id,
              user_id: profile!.id,
              mensagem: userMessage,
              modelo: selectedModel,
            }),
          });

          if (!response.ok) {
            const body = await response.text().catch(() => '');
            console.error('[Chat] Webhook n8n falhou:', response.status, body);
            toast.error('Erro ao enviar mensagem. Tente novamente.');
            return;
          }
          await fetchMessages(conversationId);
        } catch (webhookErr) {
          console.error('[Chat] Erro ao contatar webhook n8n:', webhookErr);
          toast.error('Erro ao contatar o assistente. Tente novamente.');
        }
      }
    } catch (err) {
      console.error('[Chat] Erro no envio:', err);
      toast.error('Erro ao contatar o assistente.');
    } finally {
      setIsTyping(false);
      setIsSending(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#050B17]">
      <Sidebar />
      <aside className="w-72 border-r border-[#2D6A4F]/20 bg-[#0B1221]/50 flex flex-col">
        <div className="p-4 border-b border-[#2D6A4F]/20">
          <button
            onClick={() => navigate('/assistentes')}
            className="flex items-center gap-2 text-xs text-[#F8F9FA]/60 hover:text-[#D4A017] mb-4 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Voltar ao Marketplace
          </button>
          <GovButton
            onClick={() => {
              setActiveConversation(null);
              setMessages([]);
              setDocuments([]);
            }}
            className="w-full py-2 text-xs"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Conversa
          </GovButton>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-[#F8F9FA]/40 mb-2">Histórico</p>
          {conversations.length === 0 && (
            <p className="text-xs text-[#F8F9FA]/40 text-center py-4">Nenhuma conversa ainda.</p>
          )}
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setActiveConversation(conv.id)}
              className={cn(
                'w-full text-left p-3 rounded-xl text-sm transition-all',
                activeConversation === conv.id
                  ? 'bg-[#1B4332] text-[#F8F9FA] border border-[#2D6A4F]/40'
                  : 'text-[#F8F9FA]/60 hover:bg-[#1A2F5A]/30',
              )}
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span className="truncate">{conv.titulo || 'Sem título'}</span>
              </div>
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative">
        <header className="p-6 border-b border-[#2D6A4F]/20 bg-[#0B1221]/30 backdrop-blur-md">
          <div className="flex items-center gap-4 justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#1B4332] border border-[#D4A017]/30 flex items-center justify-center">
                <Bot className="w-6 h-6 text-[#D4A017]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#F8F9FA]">{assistant?.nome}</h2>
                <p className="text-xs text-[#F8F9FA]/60">{assistant?.descricao}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs text-[#F8F9FA]/60">Modelo</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="ml-2 bg-[#0B1221]/70 border border-[#2D6A4F]/30 text-[#F8F9FA] rounded-lg py-2 px-3 text-sm focus:outline-none"
              >
                {MODEL_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, index) => (
            <div
              key={`${msg.id}-${index}`}
              className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'w-full max-w-[80%] rounded-2xl shadow-lg px-4 py-3',
                  msg.role === 'user'
                    ? 'bg-[#1B4332] text-[#F8F9FA] rounded-tr-none'
                    : 'bg-[#1C1C1E] border border-[#2D6A4F]/30 text-[#F8F9FA] rounded-tl-none',
                )}
              >
                <div className="text-sm leading-relaxed prose prose-invert break-words">
                  <ReactMarkdown>{msg.conteudo}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-[#1C1C1E] border border-[#2D6A4F]/30 p-4 rounded-2xl rounded-tl-none">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-[#D4A017] rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-[#D4A017] rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-[#D4A017] rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-6 bg-gradient-to-t from-[#050B17] to-transparent">
          <div className="max-w-4xl mx-auto space-y-4">
            <DocumentManager
              uploadedFiles={documents}
              onUploadFiles={(files) => setDocuments((prev) => [...prev, ...files])}
              onRemoveFile={(id) => setDocuments((prev) => prev.filter((f) => f.id !== id))}
              onDownloadDocument={() => toast('Download ainda será implementado')}
              className="bg-[#0B1221]/80"
            />
            <form onSubmit={handleSendMessage} className="relative">
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={
                  documents.length > 0
                    ? 'O que deseja fazer com os documentos anexados?'
                    : 'Digite sua mensagem...'
                }
                className="w-full bg-[#1C1C1E] border border-[#2D6A4F]/40 rounded-2xl py-4 pl-6 pr-16 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017] shadow-2xl"
              />
              <button
                type="submit"
                disabled={isSending || (!input.trim() && documents.length === 0)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#D4A017] rounded-xl flex items-center justify-center text-[#1C1C1E] hover:bg-[#F1C40F] transition-colors disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Chat;