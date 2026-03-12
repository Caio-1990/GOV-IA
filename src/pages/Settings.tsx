import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { GovCard } from '@/components/ui/GovCard';
import { Settings2, AlertCircle, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { getEntries, clearEntries, subscribe, type ErrorLogEntry } from '@/lib/errorLog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { GovButton } from '@/components/ui/GovButton';

const Settings = () => {
  const [entries, setEntries] = useState<ErrorLogEntry[]>(() => getEntries());
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    return subscribe(() => setEntries(getEntries()));
  }, []);

  const handleClear = () => {
    clearEntries();
    setEntries([]);
    setOpenId(null);
  };

  return (
    <div className="flex min-h-screen bg-[#050B17]">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Configurações</h1>
          <p className="text-[#F8F9FA]/60">
            Ajuste preferências de uso, notificações e opções de privacidade do Gov IA.
          </p>
        </header>
        <GovCard
          title="Preferências do usuário"
          subtitle="Controle fino do seu ambiente de trabalho."
          icon={<Settings2 className="w-5 h-5" />}
        >
          <p className="text-sm text-[#F8F9FA]/70">
            Em breve você poderá personalizar notificações, idioma, exibição de dados sensíveis e
            outros parâmetros relacionados à experiência e privacidade no painel.
          </p>
        </GovCard>

        <GovCard
          title="Logs do sistema"
          subtitle="Erros capturados nesta sessão (rede, API, etc.). Dados sensíveis são ocultados."
          icon={<AlertCircle className="w-5 h-5" />}
          className="mt-8"
        >
          <div className="space-y-3">
            {entries.length > 0 && (
              <div className="flex justify-end">
                <GovButton variant="outline" size="sm" onClick={handleClear}>
                  <Trash2 className="w-4 h-4 mr-1" />
                  Limpar logs
                </GovButton>
              </div>
            )}
            {entries.length === 0 ? (
              <p className="text-sm text-[#F8F9FA]/50">
                Nenhum erro registrado nesta sessão.
              </p>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl bg-[#0B1221]/60 border border-[#2D6A4F]/30 overflow-hidden"
                  >
                    <button
                      type="button"
                      className="w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-[#0B1221]/80 transition-colors"
                      onClick={() => setOpenId(openId === entry.id ? null : entry.id)}
                    >
                      {entry.detail ? (
                        openId === entry.id ? (
                          <ChevronDown className="w-4 h-4 shrink-0 mt-0.5 text-[#F8F9FA]/50" />
                        ) : (
                          <ChevronRight className="w-4 h-4 shrink-0 mt-0.5 text-[#F8F9FA]/50" />
                        )
                      ) : (
                        <span className="w-4 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-[#F8F9FA] truncate">
                          {entry.message || 'Erro sem mensagem'}
                        </p>
                        <p className="text-[11px] text-[#F8F9FA]/45 mt-0.5">
                          {format(new Date(entry.timestamp), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}
                          {entry.type === 'unhandledrejection' && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px]">
                              Promise
                            </span>
                          )}
                        </p>
                      </div>
                    </button>
                    {entry.detail && openId === entry.id && (
                      <pre className="px-3 pb-3 pt-0 text-[10px] text-[#F8F9FA]/60 whitespace-pre-wrap break-all font-mono border-t border-[#2D6A4F]/20">
                        {entry.detail}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </GovCard>
      </main>
    </div>
  );
};

export default Settings;

