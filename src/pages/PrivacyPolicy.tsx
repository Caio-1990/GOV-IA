"use client";

import React from "react";
import { Link } from "react-router-dom";
import { Shield, ArrowLeft } from "lucide-react";

const PrivacyPolicy = () => (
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
          <Shield className="w-5 h-5 text-[#D4A017]" />
          <span className="font-sora font-semibold">Política de Privacidade</span>
        </div>
      </div>
    </header>

    <main className="max-w-3xl mx-auto px-6 py-10 space-y-8 text-[#F8F9FA]/90 text-sm leading-relaxed">
      <p className="text-[#F8F9FA]/60 text-xs">
        Última atualização: março de 2026. Esta política está em conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD – Lei nº 13.709/2018).
      </p>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">1. Identificação do Controlador</h2>
        <p>
          O Gov IA é uma plataforma de assistentes de inteligência artificial voltada ao setor público e demais clientes. O controlador dos dados pessoais é:
        </p>
        <p className="mt-2 font-medium text-[#F8F9FA]">
          VC MARKETING DIGITAL LTDA
        </p>
        <p className="mt-1 text-[#F8F9FA]/80">
          CNPJ 43.765.337/0001-00<br />
          Rua Afonso de Lima, 1314, Apto 401 – Parque da Fonte<br />
          São José dos Pinhais/PR – CEP 83050-090
        </p>
        <p className="mt-2">
          O tratamento de dados pessoais é realizado em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018) e demais normas aplicáveis de proteção de dados.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">2. Dados Coletados</h2>
        <p>Coletamos e tratamos os seguintes dados pessoais:</p>
        <ul className="list-disc list-inside mt-2 space-y-1 ml-2">
          <li><strong>Identificação:</strong> nome e endereço de e-mail (cadastro e autenticação)</li>
          <li><strong>Uso do serviço:</strong> histórico de conversas com os assistentes de IA</li>
          <li><strong>Logs de uso:</strong> registros de acesso, entrada, saída e ações no sistema</li>
          <li><strong>Metadados técnicos:</strong> endereço IP, user agent e dados semelhantes para segurança e auditoria</li>
        </ul>
        <p className="mt-2">
          O sistema pode utilizar cookies e tecnologias similares essenciais ao funcionamento (autenticação, preferências de sessão) e logs técnicos de servidor. Não utilizamos cookies de rastreamento ou publicidade.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">3. Finalidade do Tratamento</h2>
        <p>
          Os dados são tratados para: fornecimento e melhoria dos serviços de assistentes de IA; autenticação e controle de acesso; auditoria e segurança; cumprimento de obrigações legais e regulatórias; e atendimento aos direitos dos titulares previstos na LGPD.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">4. Base Legal</h2>
        <p>
          O tratamento fundamenta-se em: (i) consentimento do titular, quando aplicável; (ii) execução de contrato ou de procedimentos preliminares; (iii) cumprimento de obrigação legal ou regulatória; (iv) exercício regular de direitos; e (v) legítimo interesse quando compatível com os direitos do titular.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">5. Compartilhamento e Operadores</h2>
        <p>
          Os dados não são comercializados. Para o funcionamento do Gov IA, utilizamos os seguintes prestadores de serviços (operadores), que podem ter acesso a dados conforme o escopo de cada serviço:
        </p>
        <ul className="list-disc list-inside mt-2 space-y-1 ml-2">
          <li><strong>Banco de dados e autenticação:</strong> Supabase (infraestrutura de banco de dados e gerenciamento de autenticação de usuários)</li>
          <li><strong>Provedores de IA:</strong> OpenAI, Anthropic e Google Gemini (para processamento de conversas e geração de respostas)</li>
          <li><strong>Automação:</strong> n8n self-hosted</li>
          <li><strong>Hospedagem:</strong> Hetzner (VPS) e Portainer (containers Docker)</li>
          <li><strong>Rede e segurança:</strong> Cloudflare (DNS, CDN, proteção) e GoDaddy (registro de domínio)</li>
        </ul>
        <p className="mt-2">
          O compartilhamento ocorre somente na medida necessária ao serviço, com obrigações contratuais de confidencialidade e conformidade com a LGPD. Os dados também podem ser compartilhados quando exigido por lei ou ordem judicial.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">6. Transferência Internacional de Dados</h2>
        <p>
          Parte dos provedores de IA (OpenAI, Anthropic, Google) possui infraestrutura fora do Brasil. Quando as conversas são enviadas a essas APIs para gerar respostas, ocorre transferência internacional de dados. Essas transferências são realizadas com base em garantias adequadas (cláusulas contratuais, certificações ou outros mecanismos previstos na LGPD – Art. 33). Os titulares podem solicitar informações adicionais sobre as garantias adotadas. Sempre que possível, adotamos medidas para minimizar a exposição de dados pessoais e limitar o envio apenas às informações estritamente necessárias para a geração de respostas pelos sistemas de inteligência artificial.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">7. Direitos do Titular (Art. 18 da LGPD)</h2>
        <p>Você tem direito a:</p>
        <ul className="list-disc list-inside mt-2 space-y-1 ml-2">
          <li>Confirmação da existência de tratamento de dados</li>
          <li>Acesso aos seus dados</li>
          <li>Correção de dados incompletos, inexatos ou desatualizados</li>
          <li>Anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade</li>
          <li>Portabilidade dos dados a outro fornecedor de serviço ou produto</li>
          <li>Informação sobre com quem compartilhamos seus dados</li>
          <li>Informação sobre a possibilidade de não fornecer consentimento e as consequências da negativa</li>
          <li>Revogação do consentimento</li>
        </ul>
        <p className="mt-3">
          Para exercer seus direitos, utilize a área de Privacidade no sistema (após login) ou entre em contato com o Encarregado de Dados (seção 11).
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">8. Retenção e Eliminação</h2>
        <p>
          Os dados são mantidos pelo tempo necessário às finalidades descritas nesta política e conforme regras de retenção configuráveis por cada cliente (órgão ou instituição). Exemplos orientativos:
        </p>
        <ul className="list-disc list-inside mt-2 space-y-1 ml-2">
          <li><strong>Dados de conta e perfil:</strong> enquanto a conta existir e, após encerramento, pelo prazo legal ou contratual aplicável</li>
          <li><strong>Conversas e mensagens:</strong> conforme política de retenção definida (ex.: 90 dias, 1 ano ou outro prazo)</li>
          <li><strong>Logs de auditoria:</strong> pelo período necessário para segurança e exigências legais (ex.: 1 a 5 anos)</li>
          <li><strong>Metadados técnicos:</strong> pelo prazo necessário para incidentes e auditoria</li>
        </ul>
        <p className="mt-2">
          Após o término do prazo ou mediante solicitação do titular (quando cabível), os dados serão eliminados ou anonimizados, salvo disposição legal ou regulatória em contrário.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">9. Segurança</h2>
        <p>
          Adotamos medidas técnicas e organizacionais para proteger os dados contra acesso não autorizado, perda, alteração ou divulgação indevida, em conformidade com o Art. 46 da LGPD. Incluem-se:
        </p>
        <ul className="list-disc list-inside mt-2 space-y-1 ml-2">
          <li>uso de HTTPS/TLS e criptografia em trânsito</li>
          <li>controle de acesso por autenticação</li>
          <li>segregação de permissões por perfil</li>
          <li>monitoramento e registro de atividades</li>
          <li>atualização e manutenção periódica da infraestrutura</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">10. Alterações</h2>
        <p>
          Esta política pode ser atualizada. Alterações relevantes serão comunicadas aos usuários. O uso continuado do sistema após a divulgação constitui aceite da nova versão. Recomendamos a leitura periódica desta página.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-sora font-semibold text-[#D4A017] mb-3">11. Encarregado de Dados e Contato</h2>
        <p>
          Para dúvidas sobre o tratamento de dados, exercício de direitos previstos na LGPD ou reclamações, entre em contato com o Encarregado de Dados Pessoais (DPO) ou com o controlador:
        </p>
        <p className="mt-2 text-[#F8F9FA]">
          Contato para assuntos relacionados à proteção de dados:{" "}
          <a href="mailto:privacidade@flowbee.com.br" className="text-[#D4A017] hover:underline">
            privacidade@flowbee.com.br
          </a>
        </p>
        <p className="mt-2 text-[#F8F9FA]">
          VC MARKETING DIGITAL LTDA<br />
          Rua Afonso de Lima, 1314, Apto 401 – Parque da Fonte<br />
          São José dos Pinhais/PR – CEP 83050-090
        </p>
        <p className="mt-2">
          Utilize o canal oficial da instituição contratante do Gov IA ou, quando aplicável, a área de Privacidade no sistema para registrar solicitações relacionadas aos seus dados.
        </p>
      </section>

      <div className="pt-8 border-t border-[#2D6A4F]/30">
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

export default PrivacyPolicy;
