"use client";

import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { GovButton } from "@/components/ui/GovButton";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const CONSENT_TERM_VERSION = "1.0";

interface ConsentModalProps {
  open: boolean;
  onConsentGiven: () => void | Promise<void>;
  loading?: boolean;
}

export function ConsentModal({ open, onConsentGiven, loading = false }: ConsentModalProps) {
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accepted) return;
    setSubmitting(true);
    try {
      await onConsentGiven();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-lg bg-[#0B1221] border-[#2D6A4F]/40 text-[#F8F9FA] [&>button]:hidden"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1B4332] border border-[#D4A017]/30">
              <ShieldCheck className="h-6 w-6 text-[#D4A017]" />
            </div>
            <div>
              <DialogTitle className="text-xl font-sora text-[#F8F9FA]">
                Consentimento para Tratamento de Dados
              </DialogTitle>
              <DialogDescription className="text-sm text-[#F8F9FA]/70 mt-0.5">
                Conforme a LGPD (Lei Geral de Proteção de Dados)
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 p-4 text-sm text-[#F8F9FA]/85 max-h-[220px] overflow-y-auto">
            <p className="mb-2">
              Para utilizar o Gov IA, é necessário aceitar os{" "}
              <Link to="/termos-de-uso" target="_blank" rel="noopener noreferrer" className="text-[#D4A017] underline hover:no-underline">
                Termos de Uso
              </Link>
              {" "}e a{" "}
              <Link to="/politica-privacidade" target="_blank" rel="noopener noreferrer" className="text-[#D4A017] underline hover:no-underline">
                Política de Privacidade
              </Link>.
            </p>
            <p className="mb-2">
              Serão coletados e processados: nome, e-mail, histórico de conversas com os assistentes de IA e registros de uso. As conversas podem ser processadas por provedores de IA (OpenAI, Anthropic, Google) para geração de respostas.
            </p>
            <p>
              Você pode solicitar acesso, correção, eliminação ou anonimização dos seus dados a qualquer momento na área de Privacidade.
            </p>
          </div>

          <label
            className={cn(
              "flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors",
              accepted ? "border-[#2D6A4F] bg-[#1B4332]/20" : "border-[#2D6A4F]/40 bg-transparent hover:border-[#2D6A4F]/60"
            )}
          >
            <Checkbox
              checked={accepted}
              onCheckedChange={(v) => setAccepted(!!v)}
              className="mt-0.5 border-[#2D6A4F] data-[state=checked]:bg-[#D4A017] data-[state=checked]:border-[#D4A017]"
            />
            <span className="text-sm text-[#F8F9FA]/90">
              Li e aceito os Termos de Uso e a Política de Privacidade, e autorizo o tratamento dos meus dados pessoais conforme a LGPD.
            </span>
          </label>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <GovButton
              type="submit"
              disabled={!accepted || loading || submitting}
              isLoading={loading || submitting}
              className="w-full sm:w-auto"
            >
              Aceitar e continuar
            </GovButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { CONSENT_TERM_VERSION };
