import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { isSuporteUser } from '@/lib/interno';
import { AlertTriangle } from 'lucide-react';
import Login from './Login';

const Index = () => {
  const { user, loading } = useAuth();

  const hasKeys = !!import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!hasKeys) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#1C1C1E] text-[#F8F9FA] p-6 text-center">
        <AlertTriangle className="w-16 h-16 text-[#D4A017] mb-4" />
        <h1 className="text-2xl font-bold mb-2">Configuração Necessária</h1>
        <p className="text-[#F8F9FA]/60 max-w-md">
          As chaves do Supabase não foram detectadas.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#050B17]">
        <div className="w-12 h-12 border-4 border-[#D4A017] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-[#D4A017] font-bold animate-pulse tracking-widest text-xs uppercase">Verificando Acesso...</p>
      </div>
    );
  }

  if (user) {
    const email = (user as { email?: string })?.email;
    return isSuporteUser(email) ? (
      <Navigate to="/interno/chamados" replace />
    ) : (
      <Navigate to="/assistentes" replace />
    );
  }
  return <Login />;
};

export default Index;