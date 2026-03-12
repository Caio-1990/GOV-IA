import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConsentGate } from "@/components/ConsentGate";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Assistants from "./pages/Assistants";
import Chat from "./pages/Chat";
import NotFound from "./pages/NotFound";
import ChangeTemporaryPassword from "./pages/ChangeTemporaryPassword";
import ResetPassword from "./pages/ResetPassword";
import Admin from "./pages/Admin";
import Settings from "./pages/Settings";
import Privacy from "./pages/Privacy";
import Suporte from "./pages/Suporte";
import InternoChamados from "./pages/InternoChamados";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster position="top-right" theme="dark" richColors />
      <BrowserRouter>
        <ConsentGate>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/politica-privacidade" element={<PrivacyPolicy />} />
          <Route path="/termos-de-uso" element={<TermsOfUse />} />
          <Route path="/alterar-senha" element={<ChangeTemporaryPassword />} />
          <Route path="/redefinir-senha" element={<ResetPassword />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/assistentes" element={<Assistants />} />
          <Route path="/privacidade" element={<Privacy />} />
          <Route path="/suporte" element={<Suporte />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/configuracoes" element={<Settings />} />
          <Route path="/interno/chamados" element={<InternoChamados />} />
          <Route path="/chat/:assistantId" element={<Chat />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </ConsentGate>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;