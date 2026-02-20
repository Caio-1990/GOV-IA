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
      
      // Adicionando a mensagem do assistente ao estado
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      toast.error(error.message || 'Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setIsTyping(false);
    }
  };
  
// Renderização das mensagens
return (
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
);