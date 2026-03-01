"use client";

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import { supabase, type Assistant } from '@/lib/supabase';
import { GovButton } from '@/components/ui/GovButton';
import { Bot, Search, Star, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

const MODEL_OPTIONS = [
  { value: 'gpt', label: 'Gpt' },
  { value: 'gemini', label: 'Gemini' },
  { value: 'claude', label: 'Claude' },
];

const Assistants = () => {
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modelMap, setModelMap] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchAssistants();
  }, []);

  const fetchAssistants = async () => {
    const { data, error } = await supabase
      .from('assistentes')
      .select('*')
      .eq('ativo', true)
      .order('nome');

    if (error) {
      toast.error('Erro ao carregar assistentes.');
    } else {
      setAssistants(data || []);
      // Initialize default model selection for each assistant
      const map: Record<string, string> = {};
      (data || []).forEach((a: Assistant) => {
        map[a.id] = map[a.id] ?? 'gpt';
      });
      setModelMap((prev) => ({ ...map, ...prev }));
    }
    setLoading(false);
  };

  const filteredAssistants = assistants.filter(a => 
    a.nome.toLowerCase().includes(search.toLowerCase()) || 
    a.descricao.toLowerCase().includes(search.toLowerCase())
  );

  const handleModelChange = (assistantId: string, value: string) => {
    setModelMap((prev) => ({ ...prev, [assistantId]: value }));
  };

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
          <div>
            <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Marketplace de Agentes</h1>
            <p className="text-[#F8F9FA]/60">Selecione uma inteligência especializada para sua tarefa.</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2D6A4F]" />
            <input 
              type="text"
              placeholder="Buscar assistente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-xl py-2.5 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
            />
          </div>
        </header>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-12 h-12 border-4 border-[#D4A017] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredAssistants.map((assistant) => (
              <div 
                key={assistant.id}
                className="group relative bg-[#1C1C1E]/80 backdrop-blur-xl border border-[#2D6A4F]/20 rounded-3xl p-6 hover:border-[#D4A017]/50 transition-all duration-300 hover:shadow-[0_20px_50px_rgba(212,160,23,0.1)]"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-[#1B4332] border border-[#D4A017]/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Bot className="w-8 h-8 text-[#D4A017]" />
                  </div>
                  <div className="flex items-center gap-1 bg-[#D4A017]/10 px-2 py-1 rounded-lg">
                    <Star className="w-3 h-3 text-[#D4A017] fill-[#D4A017]" />
                    <span className="text-[10px] font-bold text-[#D4A017]">OFICIAL</span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-[#F8F9FA] mb-2">{assistant.nome}</h3>
                <p className="text-sm text-[#F8F9FA]/60 mb-4 line-clamp-3 min-h-[60px]">
                  {assistant.descricao}
                </p>

                <div className="flex items-center gap-3 mb-4">
                  <label className="text-xs text-[#F8F9FA]/60">Modelo</label>
                  <select
                    value={modelMap[assistant.id] ?? 'gpt'}
                    onChange={(e) => handleModelChange(assistant.id, e.target.value)}
                    className="ml-2 bg-[#0B1221]/70 border border-[#2D6A4F]/30 text-[#F8F9FA] rounded-lg py-2 px-3 text-sm focus:outline-none"
                  >
                    {MODEL_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>

                <GovButton 
                  onClick={() => navigate(`/chat/${assistant.id}`, { state: { model: modelMap[assistant.id] ?? 'gpt' } })}
                  className="w-full group/btn"
                >
                  Iniciar Atendimento
                  <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                </GovButton>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Assistants;