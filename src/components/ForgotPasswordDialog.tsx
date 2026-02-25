"use client";

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { GovButton } from '@/components/ui/GovButton';
import { Mail, X } from 'lucide-react';

interface ForgotPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  onEmailChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const ForgotPasswordDialog = ({
  open,
  onOpenChange,
  email,
  onEmailChange,
  onSubmit,
  isSubmitting,
}: ForgotPasswordDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="relative max-w-md rounded-3xl border border-[#2D6A4F]/70 bg-[#090F1C]/90 p-6 shadow-[0_25px_65px_rgba(5,10,20,0.8)]">
        <DialogHeader className="space-y-1 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4A017]/80 bg-[#0B1221]">
            <Mail className="h-5 w-5 text-[#D4A017]" />
          </div>
          <DialogTitle className="text-lg font-bold text-[#F8F9FA]">
            Redefinir senha
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed text-[#F8F9FA]/60">
            Informe o e-mail cadastrado e enviaremos um link seguro para atualizar sua senha.
          </DialogDescription>
        </DialogHeader>

        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <label className="text-[12px] uppercase tracking-[0.4em] text-[#F8F9FA]/60">
            E-mail institucional
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2D6A4F]" />
            <input
              type="email"
              required
              value={email}
              onChange={(event) => onEmailChange(event.target.value)}
              placeholder="seu.email@dominio.gov"
              className="w-full rounded-2xl border border-[#2D6A4F]/40 bg-[#111829]/70 px-4 py-3 pl-11 text-sm text-[#F8F9FA] placeholder:text-[#F8F9FA]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4A017]"
            />
          </div>

          <DialogFooter className="p-0">
            <GovButton
              type="submit"
              className="w-full py-3 text-sm font-semibold tracking-[0.3em] uppercase"
              isLoading={isSubmitting}
            >
              Solicitar link seguro
            </GovButton>
          </DialogFooter>
        </form>

        <DialogClose asChild>
          <button
            type="button"
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-[#2D6A4F]/60 bg-[#0B1221] text-[#F8F9FA] shadow-lg transition hover:bg-[#1A2F5A]/60"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
};

export default ForgotPasswordDialog;