const fetchAssistants = async () => {
    const { data } = await supabase.from('assistentes').select('*').eq('ativo', true);
    if (data) {
      setAssistants(data as Assistant[]);
      if (data.length > 0) setSelectedAssistant(data[0] as Assistant);
    }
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