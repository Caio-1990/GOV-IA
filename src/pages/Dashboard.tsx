"use client";

import React from 'react';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { 
  MessageSquare, 
  Clock, 
  FileText, 
  Zap 
} from 'lucide-react';

const Dashboard = () => {
  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Dashboard Institucional</h1>
          <p className="text-[#F8F9FA]/60">Visão geral da sua atividade e produtividade com IA.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <GovCard title="Total de Consultas" icon={<MessageSquare className="w-5 h-5" />}>
            <span className="text-4xl font-bold text-[#F8F9FA]">128</span>
            <p className="text-xs text-green-500 mt-2">+12% esta semana</p>
          </GovCard>
          <GovCard title="Tempo Economizado" icon={<Clock className="w-5 h-5" />}>
            <span className="text-4xl font-bold text-[#F8F9FA]">42h</span>
            <p className="text-xs text-[#F8F9FA]/40 mt-2">Estimativa baseada em tarefas</p>
          </GovCard>
          <GovCard title="Documentos Analisados" icon={<FileText className="w-5 h-5" />}>
            <span className="text-4xl font-bold text-[#F8F9FA]">85</span>
            <p className="text-xs text-[#F8F9FA]/40 mt-2">Arquivos PDF, DOCX e TXT</p>
          </GovCard>
          <GovCard title="Eficiência Operacional" icon={<Zap className="w-5 h-5" />}>
            <span className="text-4xl font-bold text-[#F8F9FA]">94%</span>
            <p className="text-xs text-green-500 mt-2">Taxa de acerto da IA</p>
          </GovCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GovCard title="Atividade Recente">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-[#1A2F5A]/10 border border-[#2D6A4F]/10">
                  <div className="w-10 h-10 rounded-lg bg-[#1B4332] flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-[#D4A017]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#F8F9FA]">Análise de Relatório de Ocorrência</p>
                    <p className="text-xs text-[#F8F9FA]/40">Há 2 horas • Assistente Jurídico</p>
                  </div>
                </div>
              ))}
            </div>
          </GovCard>
          <GovCard title="Logs de Auditoria">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 border-b border-[#2D6A4F]/10">
                  <span className="text-xs text-[#F8F9FA]/60">Acesso ao sistema via IP 187.xx.xx.xx</span>
                  <span className="text-[10px] font-mono text-[#D4A017]">14:22:05</span>
                </div>
              ))}
            </div>
          </GovCard>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;