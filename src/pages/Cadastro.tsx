import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { GovButton } from '@/components/UI/GovButton';
import { Shield, User, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';

const Cadastro = () => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCadastro = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nome: nome,
          }
        }
      });

      if (error) throw error;

      toast.success('Solicitação enviada! Aguarde aprovação do administrador.');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao solicitar cadastro.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1A2F5A] bg-gradient-to-br from-[#1A2F5A] via-[#1C1C1E] to-[#1B4332] p-4">
      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#1B4332] border-2 border-[#D4A017] mb-4">
            <Shield className="w-8 h-8 text-[#D4A017]" />
          </div>
          <h1 className="text-3xl font-bold text-[#F8F9FA] font-sora">Solicitar Acesso</h1>
          <p className="text-[#F8F9FA]/60 mt-2">Gov IA — Polícia Penal de Goiás</p>
        </div>

        <div className="bg-[#1C1C1E]/80 backdrop-blur-xl border border-[#2D6A4F]/30 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleCadastro} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#F8F9FA]/60 ml-1">Nome Completo</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2D6A4F]" />
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2.5 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="Seu nome completo"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#F8F9FA]/60 ml-1">E-mail Institucional</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2D6A4F]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2.5 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="exemplo@policiapenal.go.gov.br"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#F8F9FA]/60 ml-1">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2D6A4F]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2.5 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#F8F9FA]/60 ml-1">Confirmar Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2D6A4F]" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#1A2F5A]/30 border border-[#2D6A4F]/30 rounded-lg py-2.5 pl-10 pr-4 text-[#F8F9FA] focus:outline-none focus:border-[#D4A017]"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <GovButton type="submit" className="w-full mt-4" isLoading={loading}>
              Enviar Solicitação
            </GovButton>
          </form>

          <div className="mt-6 text-center">
            <Link to="/login" className="text-[#F8F9FA]/60 hover:text-[#D4A017] text-sm transition-colors">
              Voltar para o Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cadastro;