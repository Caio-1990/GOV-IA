import React, { useState, useEffect, useRef } from 'react';
import { supabase, type Assistant, type Conversation, type Message } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { GovButton } from '@/components/ui/GovButton';
import { Shield, Plus, Send, LogOut, MessageSquare, User, Bot } from 'lucide-react';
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
    const { data, error } = await supabase.from('assistentes').select('*').eq('ativo', true);
    if (error) {
      toast.error('Erro ao buscar assistentes.');
      return;
    }
    if (data) {
      setAssistants(data as Assistant[]);
      if (data.length > 0) setSelectedAssistant(data[0] as Assistant);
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
    if (data) setConversations(data as Conversation[]);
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

      if (!response.ok) throw new Error('Falha na comunicação com o assistente.');

      const data = await response.json();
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
      <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-[#1A2F5A]/40 backdrop-blur-xl border-r border-[#2D6A4F]/20 flex flex-col">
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
      {/* Resto do código */}
    </div>
  );
};

export default Chat;