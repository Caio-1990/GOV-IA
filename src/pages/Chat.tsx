import React, { useState, useEffect, useRef } from 'react';
import { supabase, type Assistant, type Conversation, type Message } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { GovButton } from '@/components/ui/GovButton';
import { 
  Shield, 
  Plus, 
  Send, 
  LogOut, 
  MessageSquare, 
  User, 
  Bot, 
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const Chat = () => {
  const { profile, signOut } = useAuth();
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [selectedAssistant, setSelectedAssistant] = useState<Assistant | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || 'https://n8n.flowbee.com.br/webhook/gov-ai-chat';

  useEffect(() => {
    if (profile) {
      fetchAssistants();
      fetchConversations();
    }
  }, [profile]);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation);
    } else {
      setMessages([]);
    }
  }, [activeConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchAssistants = async () => {
    const { data } = await supabase.from('assistentes').select('*').eq('ativo', true);
    if (data) {
      setAssistants(data as Assistant[]);
      if (data.length > 0) setSelectedAssistant(data[0] as Assistant);
    }
  };

  const fetchConversations = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('conversas')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    if (data) setConversations(data as Conversation[]);
  };

  const fetchMessages = async (conversaId: string) => {
    const { data } = await supabase
      .from('mensagens')
      .select('*')
      .eq('conversa_id', conversaId)
      .order('created_at', { ascending: true });
    if (data) setMessages(data as Message[]);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || !selectedAssistant || !profile) return;

    const userMessage = input.trim();
    setInput('');
    
    let conversaId = activeConversation;
    
    if (!conversaId) {
      conversaId = crypto.randomUUID();
      const { error: convError } = await supabase.from('conversas').insert({
        id: conversaId,
        user_id: profile.id,
        assistente_id: selectedAssistant.id,
        titulo: userMessage.substring(0, 30) + '...'
      });
      
      if (convError) {
        toast.error('Erro ao iniciar conversa.');
        return;
      }
      
      setActiveConversation(conversaId);
      fetchConversations();
    }

    const newUserMsg: Message = {
      id: crypto.randomUUID(),
      conversa_id: conversaId,
      role: 'user',
      content: userMessage,
      created_at: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, newUserMsg]);
    setIsTyping(true);

    try {
      console.log('Enviando mensagem para o webhook:', userMessage); // Log da mensagem enviada
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversa_id: conversaId,
          assistente_id: selectedAssistant.id,
          user_id: profile.id,
          mensagem: userMessage
        })
      });

      console.log('Resposta do webhook:', response); // Log da resposta do webhook
      if (!response.ok) throw new Error('Falha na comunicação com o assistente.');

      const data = await response.json();
      console.log('Dados recebidos do webhook:', data); // Log dos dados recebidos
      
      // Verificando se a resposta está no formato esperado
      if (!data.mensagem || !data.mensagem.content) {
        throw new Error('Formato de resposta inesperado do assistente.');
      }

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        conversa_id: conversaId,
        role: 'assistant',
        content: data.mensagem.content,
        created_at: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      toast.error(error.message || 'Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setIsTyping(false);
    }
  };

  const startNewChat = () => {
    setActiveConversation(null);
    setMessages([]);
    setInput('');
  };

  return (
    <div className="flex h-screen bg-[#1C1C1E] text-[#F8F9FA] overflow-hidden">
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-[#1A2F5A]/40 backdrop-blur-xl border-r border-[#2D6A4F]/20 flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0",
        !sidebarOpen && "-translate-x-full"
      )}>
        <div className="p-6 flex items-center gap-3 border-b border-[#2D6A4F]/10">
          <Shield className="w-8 h-8 text-[#D4A017]" />
          <div>
            <h2 className="font-sora font-bold text-lg leading-tight">Gov IA</h2>
            <p className="text-[10px] text-[#D4A017] font-bold uppercase tracking-wider">Polícia Penal GO</p>
          </div>
        </div>

        <div className="p-4">
          <GovButton onClick={startNewChat} className="w-full justify-start gap-2 py-3">
            <Plus className="w-4 h-4" /> Nova Conversa
          </GovButton>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setActiveConversation(conv.id)}
              className={cn(
                "w-full text-left px-4 py-3 rounded-lg text-sm transition-all flex items-center gap-3",
                activeConversation === conv.id 
                  ? "bg-[#1B4332]/40 text-[#D4A017] border border-[#D4A017]/20" 
                  : "hover:bg-[#F8F9FA]/5 text-[#F8F9FA]/60"
              )}
            >
              <MessageSquare className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{conv.titulo}</span>
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-[#2D6A4F]/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[#2D6A4F] flex items-center justify-center">
              <User className="w-5 h-5 text-[#F8F9FA]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{profile?.nome}</p>
              <p className="text-[10px] text-[#F8F9FA]/40 truncate">{profile?.email}</p>
            </div>
          </div>
          <GovButton variant="ghost" onClick={signOut} className="w-full justify-start gap-2 text-red-400">
            <LogOut className="w-4 h-4" /> Sair
          </GovButton>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative min-w-0">
        <header className="lg:hidden p-4 border-b border-[#2D6A4F]/20 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)}><Menu className="w-6 h-6" /></button>
          <h1 className="font-sora font-bold">Gov IA</h1>
          <div className="w-6" />
        </header>

        <div className="px-8 py-4 border-b border-[#2D6A4F]/10 flex items-center justify-between bg-[#1C1C1E]/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            <Bot className="w-8 h-8 text-[#D4A017]" />
            <div>
              <h2 className="font-sora font-bold text-lg">{selectedAssistant?.nome || 'Assistente Gov IA'}</h2>
              <span className="text-xs text-green-500 font-medium">Operacional</span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={cn("flex w-full", msg.role === 'user' ? "justify-end" : "justify-start")}>
              <div className={cn(
                "max-w-[80%] rounded-2xl p-4 shadow-lg",
                msg.role === 'user' 
                  ? "bg-[#1B4332] text-white rounded-tr-none border border-[#D4A017]/20" 
                  : "bg-[#1A2F5A]/40 backdrop-blur-sm text-[#F8F9FA] rounded-tl-none border border-[#2D6A4F]/20"
              )}>
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                <div className="mt-2 text-[10px] opacity-40 text-right">
                  {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true, locale: ptBR })}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-[#1A2F5A]/40 backdrop-blur-sm rounded-2xl rounded-tl-none p-4 border border-[#2D6A4F]/20">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-[#D4A017] rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-[#D4A017] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-2 h-2 bg-[#D4A017] rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-8 pt-0">
          <form onSubmit={handleSendMessage} className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Digite sua mensagem..."
              className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-2xl py-4 pl-6 pr-16 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017] transition-all resize-none min-h-[60px]"
              rows={1}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#D4A017] text-[#1C1C1E] flex items-center justify-center disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </main>

      <aside className="hidden xl:flex w-80 bg-[#1C1C1E] border-l border-[#2D6A4F]/20 flex-col p-6 space-y-6">
        <h3 className="font-sora font-bold text-lg">Assistentes</h3>
        <div className="space-y-3">
          {assistants.map((ast) => (
            <button
              key={ast.id}
              onClick={() => setSelectedAssistant(ast)}
              className={cn(
                "w-full p-4 rounded-xl border transition-all text-left",
                selectedAssistant?.id === ast.id
                  ? "bg-[#1B4332]/20 border-[#D4A017]"
                  : "bg-[#1A2F5A]/10 border-[#2D6A4F]/20 hover:border-[#2D6A4F]/50"
              )}
            >
              <h4 className="font-bold text-sm">{ast.nome}</h4>
              <p className="text-[10px] text-[#F8F9FA]/50 mt-1">{ast.descricao}</p>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
};

export default Chat;