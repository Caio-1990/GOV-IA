const Chat = () => {
  // ... (código anterior)

  return (
    <div className="flex h-screen bg-[#1C1C1E] text-[#F8F9FA] overflow-hidden">
      <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-[#1A2F5A]/40 backdrop-blur-xl border-r border-[#2D6A4F]/20 flex flex-col">
        {/* ... (código anterior) */}
      </aside>
      <main className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4">
          {/* Renderização das mensagens */}
          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleSendMessage} className="flex p-4 border-t border-[#2D6A4F]/20">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2 px-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
            placeholder="Digite sua mensagem..."
          />
          <GovButton type="submit" className="ml-2">
            <Send className="w-4 h-4" />
          </GovButton>
        </form>
      </main>
    </div>
  );
};

export default Chat;