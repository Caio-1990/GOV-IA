import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { AlertTriangle } from 'lucide-react';
import Login from './Login';

const Index = () => {
  const { user, profile, loading } = useAuth();

  const hasKeys = !!import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!hasKeys) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#1C1C1E] text-[#F8F9FA] p-6 text-center">
        <AlertTriangle className="w-16 h-16 text-[#D4A017] mb-4" />
        <h1 className="text-2xl font-bold mb-2">Configuração Necessária</h1>
        <p className="text-[#F8F9FA]/60 max-w-md">
          As chaves do Supabase não foram detectadas. Certifique-se de que o arquivo <code className="bg-white/10 px-2 py-1 rounded">.env.local</code> foi criado corretamente e reinicie o servidor.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#1C1C1E]">
        <div className="w-12 h-12 border-4 border-[#D4A017] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-[#D4A017] font-bold animate-pulse tracking-widest text-xs uppercase">Iniciando Gov IA...</p>
      </div>
    );
  }

  // Sem usuário: mostra Login na mesma rota (evita loop de redirect / → /login → /)
  if (!user) {
    return <Login />;
  }

  // Se tem senha temporária, vai para alterar senha
  if (profile?.senha_temporaria) {
    return <Navigate to="/alterar-senha" replace />;
  }

  // Se é admin, vai para admin, senão vai para assistentes
  if (profile?.perfil === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/assistentes" replace />;
};

export default Index;