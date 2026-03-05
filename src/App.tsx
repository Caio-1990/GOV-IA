import type { ReactNode } from 'react';
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import AlterarSenha from "./pages/AlterarSenha";
import { useAuth } from "./hooks/useAuth";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) => {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#050B17]">
        <div className="w-12 h-12 border-4 border-[#D4A017] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  // Se for o primeiro acesso, obriga a ir para a página de troca de senha, exceto se já estiver nela
  if (profile?.senha_temporaria && location.pathname !== '/alterar-senha') {
    return <Navigate to="/alterar-senha" replace state={{ from: location }} />;
  }

  // Se o usuário já estiver na rota de troca de senha e o perfil já estiver carregado sem senha temporária, envia para o dashboard
  if (profile && !profile.senha_temporaria && location.pathname === '/alterar-senha') {
    return <Navigate to="/dashboard" replace />;
  }

  // Se for página de admin e o usuário não for admin, volta pro dashboard
  if (adminOnly && profile?.perfil !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster position="top-right" theme="dark" richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute adminOnly>
              <Admin />
            </ProtectedRoute>
          } />

          <Route path="/alterar-senha" element={
            <ProtectedRoute>
              <AlterarSenha />
            </ProtectedRoute>
          } />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;