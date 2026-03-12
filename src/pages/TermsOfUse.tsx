"use client";

import React from "react";
import { Link } from "react-router-dom";
import { FileText, ArrowLeft } from "lucide-react";

const TermsOfUse = () => (
  <div className="min-h-screen bg-[#050B17] text-[#F8F9FA]">
    <header className="border-b border-[#2D6A4F]/30 bg-[#0B1221]/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#F8F9FA]/70 hover:text-[#D4A017] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Link>
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#D4A017]" />
          <span className="font-sora font-semibold">Termos de Uso</span>
        </div>
      </div>
    </header>

    <main className="max-w-3xl mx-auto px-6 py-10 space-y-8 text-[#F8F9FA]/90 text-sm leading-relaxed">
      <p className="text-[#F8F9FA]/60 text-xs">
        Última atualização: março de 2026.
      </p>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">1. Aceite</h2>
        <p>
          Para utilizar o Gov IA, é necessário aceitar estes Termos de Uso e a{" "}
          <Link to="/politica-privacidade" className="text-[#D4A017] hover:underline">
            Política de Privacidade
          </Link>
          . Ao acessar e usar o sistema, você declara ter lido, compreendido e concordado com ambos os documentos.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">2. Descrição do Serviço</h2>
        <p>
          O Gov IA é uma plataforma de assistentes de inteligência artificial voltada ao setor público e demais clientes, oferecida como software como serviço (SaaS). O serviço permite interações com assistentes virtuais capazes de responder consultas com base em modelos de linguagem.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">3. Uso de Inteligência Artificial</h2>
        <p>
          O Gov IA utiliza tecnologias de inteligência artificial para gerar respostas automatizadas. As conversas realizadas no sistema podem ser processadas por provedores externos de modelos de IA contratados para essa finalidade, tais como OpenAI, Anthropic e Google Gemini. O tratamento de dados nessas operações está descrito na{" "}
          <Link to="/politica-privacidade" className="text-[#D4A017] hover:underline">
            Política de Privacidade
          </Link>
          , incluindo a transferência internacional de dados.
        </p>
        <p className="mt-2">
          As respostas produzidas pelos modelos de IA são baseadas em probabilidades e podem conter imprecisões. Informações críticas devem ser sempre verificadas por um usuário humano antes de serem utilizadas para decisões administrativas ou operacionais.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">4. Consentimento e Dados Pessoais</h2>
        <p>
          O uso do Gov IA envolve o tratamento de dados pessoais. É necessário fornecer consentimento explícito para o tratamento desses dados conforme a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 – LGPD). Detalhes sobre coleta, finalidade, compartilhamento e demais aspectos estão na{" "}
          <Link to="/politica-privacidade" className="text-[#D4A017] hover:underline">
            Política de Privacidade
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">5. Responsabilidade do Usuário</h2>
        <p>
        O usuário compromete-se a utilizar o sistema de forma lícita, não inserir conteúdos ilegais, sensíveis ou que violem direitos de terceiros e a não compartilhar dados de terceiros sem autorização. O controlador não se responsabiliza por conteúdos gerados pelo usuário ou por usos indevidos do sistema.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">6. Direitos do Titular (LGPD)</h2>
        <p>
        Nos termos do Art. 18 da LGPD, o usuário pode solicitar acesso, correção, anonimização ou eliminação de seus dados pessoais a qualquer momento. Para exercer esses direitos, utilize a área de Privacidade do sistema (após login) ou entre em contato com o controlador/Encarregado conforme indicado na Política de Privacidade.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">7. Alterações</h2>
        <p>
          Estes Termos de Uso podem ser alterados. Alterações relevantes serão comunicadas aos usuários. O uso continuado do sistema após a divulgação constitui aceite das novas condições.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">8. Contato</h2>
        <p>
          Para dúvidas sobre estes Termos de Uso, utilize o canal de contato indicado na Política de Privacidade ou o canal oficial da instituição contratante do Gov IA.
        </p>
      </section>

      <div className="pt-8 border-t border-[#2D6A4F]/30 flex flex-wrap gap-4">
        <Link
          to="/politica-privacidade"
          className="inline-flex items-center gap-2 text-[#D4A017] hover:underline text-sm"
        >
          Política de Privacidade
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[#D4A017] hover:underline text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao início
        </Link>
      </div>
    </main>
  </div>
);

export default TermsOfUse;
