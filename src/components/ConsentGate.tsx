"use client";

import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { ConsentModal, CONSENT_TERM_VERSION } from "./ConsentModal";

/** Rotas onde o usuário pode navegar sem ter consentimento ativo (ex: ler a política) */
const ALLOWED_WITHOUT_CONSENT = ["/privacidade", "/politica-privacidade", "/termos-de-uso", "/redefinir-senha"];

function hasActiveConsent(consents: Array<{ consentido?: boolean; revogado?: boolean }> | null): boolean {
  if (!consents || consents.length === 0) return false;
  return consents.some((c) => c.consentido === true && c.revogado !== true);
}

export function ConsentGate({ children }: { children: React.ReactNode }) {
  const { user, profile, loading: authLoading } = useAuth();
  const location = useLocation();
  const [consentChecked, setConsentChecked] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  const isAllowedWithoutConsent = ALLOWED_WITHOUT_CONSENT.some((path) =>
    location.pathname.startsWith(path)
  );

  useEffect(() => {
    if (authLoading || !user || !profile?.id) {
      if (!authLoading && !user) {
        setConsentChecked(true);
        setHasConsent(true);
        setShowModal(false);
      }
      return;
    }

    const checkConsent = async () => {
      try {
        const { data, error } = await (supabase as any)
          .schema("gov_ai")
          .from("consentimentos_lgpd")
          .select("consentido, revogado")
          .eq("user_id", profile.id)
          .order("data_consentimento", { ascending: false });

        if (error) {
          console.error("[ConsentGate] Erro ao buscar consentimentos:", error);
          setConsentChecked(true);
          setShowModal(false);
          return;
        }

        const active = hasActiveConsent(data ?? []);
        setHasConsent(active);
        setConsentChecked(true);

        if (!active && !isAllowedWithoutConsent) {
          setShowModal(true);
        } else {
          setShowModal(false);
        }
      } catch (err) {
        console.error("[ConsentGate] Erro inesperado:", err);
        setConsentChecked(true);
        setShowModal(false);
      }
    };

    void checkConsent();
  }, [user, profile?.id, authLoading, isAllowedWithoutConsent]);

  useEffect(() => {
    if (consentChecked && !hasConsent && !isAllowedWithoutConsent) {
      setShowModal(true);
    } else if (hasConsent || isAllowedWithoutConsent) {
      setShowModal(false);
    }
  }, [consentChecked, hasConsent, isAllowedWithoutConsent]);

  const handleConsentGiven = async () => {
    if (!profile?.id) return;

    setModalLoading(true);
    try {
      let ipConsentimento: string | null = null;
      try {
        const res = await fetch("https://api.ipify.org?format=json");
        const data = await res.json();
        ipConsentimento = data?.ip ?? null;
      } catch {
        /* ignora se falhar */
      }

      const { error } = await (supabase as any)
        .schema("gov_ai")
        .from("consentimentos_lgpd")
        .insert({
          user_id: profile.id,
          tipo_consentimento: "Uso de dados do sistema Gov IA",
          data_consentimento: new Date().toISOString(),
          consentido: true,
          revogado: false,
          versao_termo: CONSENT_TERM_VERSION,
          user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
          ip_consentimento: ipConsentimento,
        });

      if (error) {
        console.error("[ConsentGate] Erro ao registrar consentimento:", error);
        throw error;
      }

      setHasConsent(true);
      setShowModal(false);
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <>
      {children}
      <ConsentModal
        open={showModal}
        onConsentGiven={handleConsentGiven}
        loading={modalLoading}
      />
    </>
  );
}
