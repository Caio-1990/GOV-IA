import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { GovButton } from '@/components/ui/GovButton';
import { Shield, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      const { data: profile, error: profileError } = await supabase
        .from('gov_ai.perfis')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError) throw profileError;

      if (!profile.ativo) {
        await supabase.auth.signOut();
        toast.error('Sua conta ainda não foi ativada por um administrador.');
        return;
      }

      toast.success('Bem-vindo ao Gov IA!');
      if (profile.perfil === 'admin') {
        navigate('/admin');
      } else {
        navigate('/chat');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao entrar no sistema.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1A2F5A] bg-gradient-to-br from-[#1A2F5A] via-[#1C1C1E] to-[#1B4332] p-4">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#D4A017 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}></div>
      
      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#1B4332] border-2 border-[#D4A017] shadow-[0_0_30px_rgba(212,160,23,0.2)] mb-4">
            <Shield className="w-10 h-10 text-[#D4A017]" />
          </div>
          <h1 className="text-4xl font-bold text-[#F8F9FA] font-sora tracking-tight">Gov IA</h1>
          <p className="text-[#F8F9FA]/60 mt-2 font-medium">Sistema de Inteligência Artificial</p>
          <p className="text-[#D4A017] text-sm font-semibold uppercase tracking-widest mt-1">Polícia Penal de Goiás</p>
        </div>

        <div className="bg-[#1C1C1E]/80 backdrop-blur-xl border border-[#2D6A4F]/30 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#F8F9FA]/80 ml-1">E-mail Institucional</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#2D6A4F]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-3 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017] transition-colors"
                  placeholder="exemplo@policiapenal.go.gov.br"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[#F8F9FA]/80 ml-1">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#2D6A4F]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-3 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017] transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <GovButton type="submit" className="w-full py-4 text-lg" isLoading={loading}>
              Entrar no Sistema
            </GovButton>
          </form>

          <div className="mt-8 text-center">
            <p className="text-[#F8F9FA]/60 text-sm">
              Não possui acesso?{' '}
              <Link to="/cadastro" className="text-[#D4A017] hover:underline font-semibold">
                Solicitar Cadastro
              </Link>
            </p>
          </div>
        </div>
        
        <p className="text-center text-[#F8F9FA]/30 text-xs mt-8">
          © 2024 Governo do Estado de Goiás - Uso Restrito e Monitorado
        </p>
      </div>
    </div>
  );
};

export default Login;