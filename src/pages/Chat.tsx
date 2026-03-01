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
import { cn } from '@/lib/utils';

const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;
const N8N_DOCUMENT_URL = import.meta.env.VITE_N8N_DOCUMENT_URL;

const MODEL_OPTIONS = [
  { value: 'gpt', label: 'Gpt' },
  { value: 'gemini', label: 'Gemini' },
  { value: 'claude', label: 'Claude' },
];

// Helper utilities for deduplication and sorting
const normalizeContent = (s?: string) =>
  String(s ?? '').replace(/\s+/g, ' ').trim();

const messageFingerprint = (m: Partial<Message>) =>
  `${m.role ?? ''}::${normalizeContent(m.conteudo)}`;

const dedupeAndSortMessages = (messages: Message[]) => {
  const map = new Map<string, Message>();

  for (const m of messages) {
    const key = messageFingerprint(m);
    if (!map.has(key)) {
      map.set(key, m);
    } else {
      // If multiple messages have same fingerprint, keep the earliest created_at
      const existing = map.get(key)!;
      const existingTime = new Date(existing.created_at || 0).getTime();
      const mTime = new Date(m.created_at || 0).getTime();
      if (mTime < existingTime) {
        map.set(key, m);
      }
    }
  }

  const uniques = Array.from(map.values());
  uniques.sort((a, b) => {
    const ta = new Date(a.created_at || 0).getTime();
    const tb = new Date(b.created_at || 0).getTime();
    return ta - tb;
  });
  return uniques;
};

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
    // Subscribing to auth state changes; capture returned data then cleanup safely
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
    if (assistantId) {
      fetchAssistant();
    }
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

    if (!error) {
      setAssistant(data);
    }
  };

  const fetchConversations = useCallback(async () => {
    if (!assistantId || !profile?.id) {
      return;
    }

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

  const fetchMessages = useCallback(
    async (conversationId: string) => {
      const { data, error } = await supabase
        .schema('gov_ai')
        .from('mensagens')
        .select('*')
        .eq('conversa_id', conversationId)
        .order('created_at', { ascending: true });

      if (!error) {
        const incoming: Message[] = data ?? [];
        // Merge server messages with existing local ones, preferring unique fingerprints
        setMessages((prev) => {
          // Combine existing and incoming; keep unique by fingerprint and sort
          const combined = [...prev, ...incoming];
          return dedupeAndSortMessages(combined);
        });
      }
    },
    [],
  );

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

  // Upload a single document to the separate document webhook.
  // Returns a result object (e.g. { url, id }) if successful, or null.
  const uploadDocumentToN8N = async (doc: UploadedDocument, conversaId?: string) => {
    if (!N8N_DOCUMENT_URL) return null;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = (session as any)?.access_token;

      const payload = {
        id: doc.id,
        nome: doc.nome,
        tipo: doc.tipo,
        tamanho: doc.tamanho,
        base64: doc.base64,
        conversa_id: conversaId,
        user_id: profile?.id,
        assistente_id: assistant?.id,
      };

      const res = await fetch(N8N_DOCUMENT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        console.warn('Documento não enviado (status):', res.status);
        return null;
      }

      const json = await res.json();
      return json;
    } catch (err) {
      console.error('Erro enviando documento ao N8N_DOCUMENT_URL:', err);
      return null;
    }
  };

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!assistant || isSending || (!input.trim() && documents.length === 0)) {
      // require either text or at least one document
      return;
    }

    setIsSending(true);
    const userMessage = input.trim();
    setInput('');

    let conversationId = activeConversation;

    if (!conversationId) {
      const { data, error } = await supabase
        .schema('gov_ai')
        .from('conversas')
        .insert({
          user_id: profile?.id,
          assistente_id: assistant.id,
          titulo: userMessage.substring(0, 64) || `Sem título ${new Date().toISOString()}`,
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

    // 1) Send main user message via RPC (existing flow)
    try {
      const { data: rpcData, error: rpcError } = await supabase
        .schema('gov_ai')
        .rpc('insert_mensagem', {
          p_conversa_id: conversationId,
          p_role: 'user',
          p_conteudo: userMessage,
        });

      if (rpcError) {
        console.error('RPC insert_mensagem error:', rpcError);
        if (rpcError.message && String(rpcError.message).includes('Refresh Token')) {
          toast.error('Sua sessão expirou. Faça login novamente.');
          navigate('/login');
          return;
        }
        toast.error('Erro ao enviar mensagem.');
        setIsSending(false);
        return;
      }

      const inserted = Array.isArray(rpcData) ? rpcData[0] : rpcData;
      const newMsgId = inserted?.id ?? crypto.randomUUID();

      // Optimistic add of the text message
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsgId)) return prev;

        const optimistic: Message = {
          id: newMsgId,
          role: 'user',
          conteudo: userMessage,
          created_at: inserted?.created_at ?? new Date().toISOString(),
          conversa_id: conversationId!,
        };

        const merged = dedupeAndSortMessages([...prev, optimistic]);
        return merged;
      });
    } catch (err) {
      console.error('Erro no fluxo de envio:', err);
      toast.error('Erro ao enviar mensagem.');
      setIsSending(false);
      return;
    }

    // 2) If there are documents, create optimistic file messages and upload each file to N8N_DOCUMENT_URL
    if (documents.length > 0) {
      // create optimistic messages for each document
      const fileMessages: Message[] = documents.map((doc) => {
        const kb = (doc.tamanho / 1024).toFixed(2);
        return {
          id: doc.id, // use doc id for easier updates
          role: 'user',
          conteudo: `**Arquivo enviado:** ${doc.nome} (${kb} KB)\n\n_ID: ${doc.id}_`,
          created_at: new Date().toISOString(),
          conversa_id: conversationId!,
        } as Message;
      });

      setMessages((prev) => dedupeAndSortMessages([...prev, ...fileMessages]));

      // upload files in background and update messages with any returned URL
      (async () => {
        await Promise.all(
          documents.map(async (doc) => {
            const result = await uploadDocumentToN8N(doc, conversationId!);
            if (result) {
              // If webhook returned a url or id, update the message content
              const url = (result as any).url ?? (result as any).file_url ?? null;
              const returnedId = (result as any).id ?? null;

              setMessages((prev) =>
                prev.map((m) => {
                  if (m.id === doc.id) {
                    const kb = (doc.tamanho / 1024).toFixed(2);
                    const newContent = url
                      ? `**Arquivo enviado:** [${doc.nome}](${url}) (${kb} KB)`
                      : returnedId
                      ? `**Arquivo enviado:** ${doc.nome} (${kb} KB)\n\n_ID registrado: ${returnedId}_`
                      : `**Arquivo enviado:** ${doc.nome} (${kb} KB)`;
                    return { ...m, conteudo: newContent };
                  }
                  return m;
                }),
              );
            } else {
              // if upload failed, mark message accordingly
              setMessages((prev) =>
                prev.map((m) => {
                  if (m.id === doc.id) {
                    const kb = (doc.tamanho / 1024).toFixed(2);
                    const newContent = `**Arquivo (envio falhou):** ${doc.nome} (${kb} KB)\n\n_ID: ${doc.id}_`;
                    return { ...m, conteudo: newContent };
                  }
                  return m;
                }),
              );
              toast.error(`Falha ao enviar o arquivo ${doc.nome}`);
            }
          }),
        );

        // after attempting uploads, clear the local documents state
        setDocuments([]);
      })();
    }

    // 3) Continue to notify main webhook with metadata (existing behavior)
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = (session as any)?.access_token;
      const safeDocs = documents.map((d) => ({
        id: d.id,
        nome: d.nome,
        tamanho: d.tamanho,
        tipo: d.tipo,
      }));

      if (N8N_WEBHOOK_URL) {
        // Notify webhook (fire-and-forget) and schedule immediate/short delayed fetches
        fetch(N8N_WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({
            conversa_id: conversationId,
            assistente_id: assistant.id,
            user_id: profile?.id,
            mensagem: userMessage,
            documentos: safeDocs,
            modelo: selectedModel,
          }),
        }).catch(() => {
          // non-blocking
        });

        // Force-fetch messages to pick up assistant reply (short polling)
        // Immediate, and two delayed attempts to cover small processing latency on n8n/backend
        try {
          fetchMessages(conversationId!);
          setTimeout(() => fetchMessages(conversationId!), 500);
          setTimeout(() => fetchMessages(conversationId!), 2000);
        } catch {
          // ignore fetch errors here
        }
      }
    } catch {
      // ignore
    }

    setIsTyping(false);
    setIsSending(false);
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
          <GovButton onClick={() => setActiveConversation(null)} className="w-full py-2 text-xs">
            <Plus className="w-4 h-4 mr-2" />
            Nova Conversa
          </GovButton>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-[#F8F9FA]/40 mb-2">Histórico</p>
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
            <div key={`${msg.id ?? msg.created_at}-${index}`} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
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
              onDownloadDocument={() => toast('Funcionalidade de download ainda será implementada')}
              className="bg-[#0B1221]/80"
            />
            <form onSubmit={handleSendMessage} className="relative">
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Digite sua mensagem institucional..."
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