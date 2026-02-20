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